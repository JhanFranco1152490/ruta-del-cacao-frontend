import type { Farm } from '@/lib/api/farm-detail';
import { isApiError } from '@/lib/api/errors';
import { type CachedRead, readThroughCache } from '@/lib/offline/cached-read';

import { filterFarms, readSavedFarms } from './farm-list-cache';
import type {
  FarmMapPoint,
  FarmMapQuery,
  FarmMunicipalityCount,
} from './map-api';

// El mapa con copia en el dispositivo. Un filtro o un municipio que nunca se pidieron con conexión se
// arman con las fincas guardadas, solo si están todas: contar sobre una parte daría cifras falsas.
async function readFarmMap<T>(
  userId: string,
  key: string,
  fetcher: () => Promise<T>,
  query: FarmMapQuery,
  municipality: string | null,
  fromFarms: (farms: Farm[]) => T,
): Promise<CachedRead<T>> {
  try {
    return await readThroughCache(userId, key, fetcher);
  } catch (error) {
    if (isApiError(error)) throw error;
    const saved = await readSavedFarms(userId, query.producer);
    if (!saved?.complete) throw error;
    const farms = filterFarms(saved.farms, {
      search: query.search,
      municipality: municipality ?? undefined,
    });
    return { data: fromFarms(farms), savedAt: saved.savedAt };
  }
}

function countByMunicipality(farms: Farm[]): FarmMunicipalityCount[] {
  const counts = new Map<string, number>();
  for (const { municipality } of farms) {
    counts.set(municipality.id, (counts.get(municipality.id) ?? 0) + 1);
  }
  return [...counts].map(([municipality_id, farm_count]) => ({
    municipality_id,
    farm_count,
  }));
}

const toMapPoint = ({
  id,
  name,
  is_active,
  location,
  producer,
}: Farm): FarmMapPoint => ({ id, name, is_active, location, producer });

const params = (query: FarmMapQuery, municipality?: string | null) => {
  const values = new URLSearchParams();
  if (query.search) values.set('search', query.search);
  if (query.producer) values.set('producer', query.producer);
  if (municipality) values.set('municipality', municipality);
  return values.toString();
};

export const readFarmMapCounts = (
  userId: string,
  query: FarmMapQuery,
  fetcher: () => Promise<FarmMunicipalityCount[]>,
) =>
  readFarmMap(
    userId,
    `farm-map:counts:${params(query)}`,
    fetcher,
    query,
    null,
    countByMunicipality,
  );

export const readFarmMapPoints = (
  userId: string,
  municipality: string | null,
  query: FarmMapQuery,
  fetcher: () => Promise<FarmMapPoint[]>,
) =>
  readFarmMap(
    userId,
    `farm-map:points:${params(query, municipality)}`,
    fetcher,
    query,
    municipality,
    (farms) => farms.map(toMapPoint),
  );
