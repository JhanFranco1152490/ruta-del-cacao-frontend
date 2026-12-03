import type { QueryClient } from '@tanstack/react-query';

import {
  activityMonthQuery,
  pendingActivitiesQuery,
} from '@/features/activities/api';
import { dryingsQuery } from '@/features/drying/api';
import { fermentationsQuery } from '@/features/fermentation/api';
import {
  harvestCollectorsQuery,
  harvestMonthQuery,
} from '@/features/harvests/api';
import { pendingMonitoringsQuery } from '@/features/health/pending-monitorings';
import { activePestsDiseasesQuery } from '@/features/health/pest-api';
import { waitingDetectionsQuery } from '@/features/health/waiting-detections';
import { activityAssigneesQuery } from '@/lib/api/activity-assignees';
import {
  agriculturalInputsQuery,
  farmInputsQuery,
  inputStocksQuery,
} from '@/lib/api/input-catalog';
import { plotsCharacterizationsQuery } from '@/lib/api/plot-characterizations';
import { savedPlotOptionsQuery } from '@/lib/api/plot-options';
import type { components } from '@/lib/api/schema';
import { isFarmEmployee } from '@/lib/farm-scope';
import { todayInBogota } from '@/lib/format/dates';
import { hasPermission, type Permission, PERMISSIONS } from '@/lib/permissions';

type SessionUser = components['schemas']['SessionUser'];

// Lo recién guardado no se vuelve a pedir aunque la conexión vaya y venga.
export const WARMUP_FRESH_MS = 5 * 60_000;

// Pide por adelantado lo que leen las pantallas de captura en campo, para que su copia esté en el
// dispositivo aunque no se hayan abierto con conexión. Son las mismas consultas de esas pantallas, y
// solo las de lo que la cuenta puede registrar. Una que falle no impide las demás. La cuenta técnica
// queda fuera: primero elige un productor.
export async function warmFieldCopies(
  queryClient: QueryClient,
  user: SessionUser,
) {
  // Sin la política aceptada no se guarda nada en el dispositivo por adelantado.
  if (user.is_superuser || user.policy_accepted === false) return;
  const can = (permission: Permission) => hasPermission(user, permission);
  const today = todayInBogota();
  const month = today.slice(0, 7);
  const fresh = { staleTime: WARMUP_FRESH_MS };
  const reads: Promise<unknown>[] = [];

  if (can(PERMISSIONS.ACTIVITIES_COMPLETE)) {
    reads.push(
      warmActivities(queryClient, user, today),
      queryClient.prefetchQuery({
        ...activityMonthQuery(user.id, month, null),
        ...fresh,
      }),
      queryClient.prefetchQuery({
        ...pendingMonitoringsQuery(user.id, today, null),
        ...fresh,
      }),
      queryClient.prefetchQuery({
        ...activePestsDiseasesQuery(user.id),
        ...fresh,
      }),
    );
    if (can(PERMISSIONS.ACTIVITIES_ADD)) {
      reads.push(
        queryClient.prefetchQuery({
          ...activityAssigneesQuery(user.id, null),
          ...fresh,
        }),
        queryClient.prefetchQuery({
          ...waitingDetectionsQuery(user.id, null),
          ...fresh,
        }),
      );
    }
  }
  if (can(PERMISSIONS.HARVESTS_ADD)) {
    reads.push(
      warmHarvestSources(queryClient, user),
      queryClient.prefetchQuery({
        ...harvestCollectorsQuery(user.id, null),
        ...fresh,
      }),
      queryClient.prefetchQuery({
        ...harvestMonthQuery(user.id, month, null),
        ...fresh,
      }),
    );
  }
  if (can(PERMISSIONS.FERMENTATION_LOG_TURNS)) {
    reads.push(
      queryClient.prefetchQuery({
        ...fermentationsQuery(user.id, null),
        ...fresh,
      }),
    );
  }
  if (can(PERMISSIONS.DRYING_LOG)) {
    reads.push(
      queryClient.prefetchQuery({ ...dryingsQuery(user.id, null), ...fresh }),
    );
  }
  await Promise.allSettled(reads);
}

// Lo pendiente dice en qué fincas hay labores por registrar: de esas se guardan los insumos.
async function warmActivities(
  queryClient: QueryClient,
  user: SessionUser,
  today: string,
) {
  const pending = await queryClient.fetchQuery({
    ...pendingActivitiesQuery(user.id, today, null),
    staleTime: WARMUP_FRESH_MS,
  });
  if (!hasPermission(user, PERMISSIONS.INPUTS_VIEW)) return;
  const fresh = { staleTime: WARMUP_FRESH_MS };
  const employee = isFarmEmployee(user);
  const farmIds = [...new Set(pending.data.map((item) => item.plot.farm.id))];
  await Promise.allSettled([
    // Un empleado gasta de lo que hay en la finca; el Productor, de su catálogo completo.
    !employee &&
      queryClient.prefetchQuery({
        ...agriculturalInputsQuery(user.id, null),
        ...fresh,
      }),
    ...farmIds.flatMap((farmId) => [
      employee &&
        queryClient.prefetchQuery({
          ...farmInputsQuery(user.id, farmId),
          ...fresh,
        }),
      queryClient.prefetchQuery({
        ...inputStocksQuery(user.id, farmId),
        ...fresh,
      }),
    ]),
  ]);
}

// El formulario de cosecha pide las parcelas y, con sus ids, las fichas.
async function warmHarvestSources(queryClient: QueryClient, user: SessionUser) {
  if (!hasPermission(user, PERMISSIONS.PLOTS_VIEW)) return;
  const plots = await queryClient.fetchQuery({
    ...savedPlotOptionsQuery(user.id, {}),
    staleTime: WARMUP_FRESH_MS,
  });
  const plotIds = plots.data.options.map((plot) => plot.id);
  if (!plotIds.length) return;
  await queryClient.prefetchQuery({
    ...plotsCharacterizationsQuery(user.id, plotIds),
    staleTime: WARMUP_FRESH_MS,
  });
}
