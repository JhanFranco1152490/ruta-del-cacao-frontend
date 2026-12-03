import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useSession } from '@/hooks/use-session';
import { apiFetch } from '@/lib/api/client';
import { isApiError } from '@/lib/api/errors';
import { queryKeys } from '@/lib/api/query-keys';
import type { components, operations } from '@/lib/api/schema';
import { type Farm, fetchFarm } from '@/lib/api/farm-detail';
import { readThroughCache } from '@/lib/offline/cached-read';
import { keepPreviousWhileOnline } from '@/lib/offline/keep-previous-while-online';
import { LIST_REFETCH_INTERVAL_MS } from '@/lib/query-client';
import { apiPath } from '@/lib/api/path';

import { farmDirectoryKey, PAGE_SIZE, readFarmList } from './farm-list-cache';

// La lectura de una finca vive en `lib/api/farm-detail.ts`: la comparte el dominio de parcelas.
export { type Farm, fetchFarm, useFarmDetail } from '@/lib/api/farm-detail';

type Schemas = components['schemas'];
export type FarmPage = Schemas['PaginatedFarmList'];
export type FarmCreateRequest = Schemas['FarmCreateRequest'];
export type FarmUpdateRequest = Schemas['PatchedFarmUpdateRequest'];

export { PAGE_SIZE };

// El tope de una página de la API.
const DIRECTORY_SIZE = 100;

export type FarmQuery = {
  search?: string;
  page?: number;
  municipality?: string;
  producer?: string;
};

function listPath(query: FarmQuery) {
  return apiPath('/api/farms', {
    search: query.search,
    municipality: query.municipality,
    producer: query.producer,
    page: query.page ?? 1,
    page_size: PAGE_SIZE,
  });
}

export const fetchFarms = (query: FarmQuery, signal?: AbortSignal) =>
  apiFetch<FarmPage>(listPath(query), { signal });
export const postFarm = (body: FarmCreateRequest) =>
  apiFetch<Farm>('/api/farms', { method: 'POST', body });
export const patchFarm = (id: string, body: FarmUpdateRequest) =>
  apiFetch<Farm>(`/api/farms/${id}`, { method: 'PATCH', body });

// Con copia en el dispositivo: sin conexión se llega a las fincas ya vistas (para abrirlas o
// registrar en ellas una parcela). `savedAt` dice que lo que se ve es la copia y de cuándo.
export function useFarms(query: FarmQuery) {
  const userId = useSession().data?.id;
  return useQuery({
    queryKey: queryKeys.farms.list(query),
    queryFn: ({ signal }) =>
      readFarmList(userId!, query, () => fetchFarms(query, signal)),
    select: ({ data, savedAt }) => ({ ...data, savedAt }),
    enabled: !!userId,
    networkMode: 'offlineFirst',
    refetchInterval: LIST_REFETCH_INTERVAL_MS,
    // Al paginar o buscar se conserva la página anterior en pantalla hasta que llega la nueva.
    placeholderData: keepPreviousWhileOnline,
  });
}

// Cuando las fincas no caben en una página, guarda todas en el dispositivo para buscarlas y verlas en
// el mapa sin conexión. No devuelve nada: quien las lee es la lista y el mapa.
export function useFarmDirectory(
  producer: string | undefined,
  { enabled }: { enabled: boolean },
) {
  const userId = useSession().data?.id;
  useQuery({
    queryKey: queryKeys.farms.directory(producer),
    queryFn: ({ signal }) =>
      readThroughCache(userId!, farmDirectoryKey(producer), () =>
        apiFetch<FarmPage>(
          apiPath('/api/farms', {
            producer,
            page: 1,
            page_size: DIRECTORY_SIZE,
          }),
          { signal },
        ),
      ),
    enabled: enabled && !!userId,
  });
}

export const useFarm = (
  id: string,
  options?: {
    enabled?: boolean;
    staleTime?: number;
    refetchOnMount?: boolean | 'always';
  },
) =>
  useQuery({
    queryKey: queryKeys.farms.detail(id),
    queryFn: ({ signal }) => fetchFarm(id, signal),
    ...options,
  });

// Activar o desactivar se hace en línea: la persona necesita ver el resultado en el momento, y
// un cambio de estado no es una captura de campo.
export function useChangeFarmStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    // Es solo en línea y la persona espera la respuesta: sin red debe fallar en el acto con un
    // aviso. Por defecto TanStack la dejaría en pausa y la ejecutaría sola al volver la red,
    // cuando ya nadie lo está pidiendo.
    networkMode: 'always',
    mutationFn: ({
      id,
      isActive,
      expectedVersion,
    }: {
      id: string;
      isActive: boolean;
      expectedVersion: number;
    }) =>
      patchFarm(id, { is_active: isActive, expected_version: expectedVersion }),
    onSuccess: (farm) => {
      queryClient.setQueryData(queryKeys.farms.detail(farm.id), farm);
      // No solo la lista: la pantalla de detalle (con su propia copia) y el mapa también muestran
      // el estado, y sin esto seguirían con el anterior al volver a ellos.
      void queryClient.invalidateQueries({ queryKey: queryKeys.farms.all() });
    },
    onError: (error) => {
      // Con una versión obsoleta la lista en pantalla ya no es la del servidor: se vuelve a
      // pedir para que el siguiente intento use la versión vigente.
      if (isApiError(error) && error.code === 'stale_version') {
        void queryClient.invalidateQueries({ queryKey: queryKeys.farms.all() });
      }
    },
  });
}

type FarmDeleteQuery = operations['farms_destroy']['parameters']['query'];

// La versión leída va en la URL y no en un cuerpo: un DELETE con cuerpo no tiene significado
// definido en HTTP y algunos intermediarios lo descartan.
export const deleteFarm = (id: string, expectedVersion: number) => {
  const query: FarmDeleteQuery = { expected_version: expectedVersion };
  const params = new URLSearchParams({
    expected_version: String(query.expected_version),
  });
  return apiFetch<void>(`/api/farms/${id}?${params}`, { method: 'DELETE' });
};

// Eliminar una finca creada por error es solo en línea: no pasa por la cola del dispositivo.
export function useDeleteFarm() {
  const queryClient = useQueryClient();
  return useMutation({
    // Es solo en línea y la persona espera la respuesta: sin red debe fallar en el acto con un
    // aviso. Por defecto TanStack la dejaría en pausa y la ejecutaría sola al volver la red,
    // cuando ya nadie lo está pidiendo.
    networkMode: 'always',
    mutationFn: ({
      id,
      expectedVersion,
    }: {
      id: string;
      expectedVersion: number;
    }) => deleteFarm(id, expectedVersion),
    onSuccess: (_, { id }) => {
      queryClient.removeQueries({ queryKey: queryKeys.farms.detail(id) });
      // La lista y el mapa (conteos y puntos) dejan de mostrarla.
      void queryClient.invalidateQueries({ queryKey: queryKeys.farms.all() });
    },
  });
}
