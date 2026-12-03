import { isApiError } from '@/lib/api/errors';
import { queryKeys } from '@/lib/api/query-keys';
import { isRetryableStatus, type SyncAdapter } from '@/lib/offline/adapters';

import { putCharacterization } from './api';
import {
  CHARACTERIZATION_RESOURCE,
  type CharacterizationPayload,
} from './characterization-queue';

export const CHARACTERIZATION_PLOT_DELETED_CODE =
  'characterization_plot_deleted';
export const CHARACTERIZATION_PLOT_DELETED_MESSAGE =
  'La parcela de esta caracterización fue eliminada. Descarta este registro.';

export const characterizationSyncAdapter: SyncAdapter = {
  resource: CHARACTERIZATION_RESOURCE,

  // El registro encolado solo sabe su parcela, no su finca: se refrescan las fichas de todas las
  // fincas y de las listas de parcelas, que son pocas y se piden en una sola consulta cada una, y
  // el historial de la parcela, que tiene una versión más.
  refreshAfterSync: (item) => [
    queryKeys.characterizations.allFarms(),
    queryKeys.characterizations.allPlotLists(),
    queryKeys.characterizations.history(item.parentId!),
  ],

  // El padre del registro es la parcela, y la ficha se guarda en su dirección. Salvo el contexto
  // de la bandeja, el contenido es el cuerpo del PUT: la versión leída y la hora en que se guardó
  // en el dispositivo.
  async send(item) {
    const body = { ...(item.payload as CharacterizationPayload) };
    delete body.context;
    await putCharacterization(item.parentId!, body);
  },

  // Sin respuesta de la API (sin red) o con una que puede cambiar sola, se reintenta. El resto
  // (versión obsoleta, variedad desactivada, parcela o finca inactiva, datos rechazados) no
  // mejora reintentando: va a la bandeja con el mensaje del servidor. Con `stale_version` se
  // guarda la ficha vigente, para mostrarla al corregir sin otra consulta.
  parseConflict(error) {
    if (!isApiError(error) || isRetryableStatus(error.status)) return null;
    if (error.status === 404) {
      return {
        code: CHARACTERIZATION_PLOT_DELETED_CODE,
        message: CHARACTERIZATION_PLOT_DELETED_MESSAGE,
      };
    }
    return {
      code: error.code,
      message: error.message,
      data:
        'current' in error.body ? { current: error.body.current } : undefined,
    };
  },
};
