import type { Farm } from '@/lib/api/farm-detail';
import { isApiError } from '@/lib/api/errors';
import { matchesSearch } from '@/lib/format/search';
import { type CachedRead, readThroughCache } from '@/lib/offline/cached-read';
import { getOfflineDb } from '@/lib/offline/db';

import type { FarmPage, FarmQuery } from './api';

export const PAGE_SIZE = 20;

// La lista y el buscador de finca piden lo mismo de formas distintas (con la página 1 o sin ella):
// la clave se arma campo a campo para que compartan la copia.
export const farmListCacheKey = ({
  producer,
  municipality,
  search,
  page,
}: FarmQuery) =>
  `farms:list:${producer ?? ''}:${municipality ?? ''}:${search ?? ''}:${page ?? 1}`;

// Todas las fincas que alcanza la cuenta (o las de un productor), pedidas de una vez cuando no caben
// en una página: con ellas se busca y se dibuja el mapa sin conexión.
export const farmDirectoryKey = (producer?: string) =>
  `farms:directory:${producer ?? ''}`;

export type SavedFarms = {
  farms: Farm[];
  savedAt: number;
  // Falso si el servidor tiene más fincas de las que hay aquí.
  complete: boolean;
};

export async function readSavedFarms(
  userId: string,
  producer: string | undefined,
): Promise<SavedFarms | undefined> {
  const { cache } = getOfflineDb(userId);
  const [directory, firstPage] = await Promise.all(
    [farmDirectoryKey(producer), farmListCacheKey({ producer })].map((key) =>
      cache
        .get(key)
        .then(
          (entry) =>
            entry && {
              farms: (entry.value as FarmPage).results,
              savedAt: entry.fetchedAt,
              complete:
                (entry.value as FarmPage).count <=
                (entry.value as FarmPage).results.length,
            },
        )
        .catch(() => undefined),
    ),
  );
  // Una primera página que ya las trae todas y es más nueva manda sobre el directorio.
  if (firstPage?.complete && firstPage.savedAt >= (directory?.savedAt ?? 0)) {
    return firstPage;
  }
  return directory ?? firstPage;
}

export const filterFarms = (
  farms: readonly Farm[],
  { search, municipality }: Pick<FarmQuery, 'search' | 'municipality'>,
) =>
  farms.filter(
    (farm) =>
      matchesSearch([farm.name], search ?? '') &&
      (!municipality || farm.municipality.id === municipality),
  );

// La lista de fincas con copia en el dispositivo. Una búsqueda, un municipio o una página que nunca
// se pidieron con conexión se resuelven aquí con las fincas guardadas: en campo hay que poder llegar
// a una finca escribiendo su nombre.
export async function readFarmList(
  userId: string,
  query: FarmQuery,
  fetcher: () => Promise<FarmPage>,
): Promise<CachedRead<FarmPage>> {
  try {
    return await readThroughCache(userId, farmListCacheKey(query), fetcher);
  } catch (error) {
    if (isApiError(error)) throw error;
    const saved = await readSavedFarms(userId, query.producer);
    if (!saved) throw error;
    const found = filterFarms(saved.farms, query);
    const start = ((query.page ?? 1) - 1) * PAGE_SIZE;
    return {
      data: {
        count: found.length,
        next: null,
        previous: null,
        results: found.slice(start, start + PAGE_SIZE),
      },
      savedAt: saved.savedAt,
    };
  }
}
