'use client';

import { liveQuery } from 'dexie';
import { useEffect, useState } from 'react';

import { useQueueMutation, useQueuedRecord } from '@/hooks/use-queue-mutation';
import { queryKeys } from '@/lib/api/query-keys';
import { discard, sendWhenOnline } from '@/lib/offline/sync-queue';

import {
  characterizationQueueId,
  type CharacterizationContext,
  enqueueCharacterization,
  getQueuedCharacterization,
  listFailedCharacterizationPlotIds,
  listQueuedCharacterizations,
  type QueuedCharacterization,
  resubmitCharacterization,
} from './characterization-queue';
import type { CharacterizationFormFields } from './schemas';

export const useQueuedCharacterization = (plotId: string) =>
  useQueuedRecord(
    (userId) => queryKeys.characterizations.queued(userId, plotId),
    (userId) => getQueuedCharacterization(userId, plotId),
  );

// Las parcelas cuya ficha falló al enviarse. Se actualiza sola cuando la cola cambia.
export function useFailedCharacterizationPlotIds(userId: string | undefined) {
  const [state, setState] = useState<{ userId?: string; ids?: string[] }>({});

  useEffect(() => {
    if (!userId) return;
    const subscription = liveQuery(() =>
      listFailedCharacterizationPlotIds(userId),
    ).subscribe({
      next: (ids) => setState({ userId, ids }),
      error: () => setState({ userId, ids: [] }),
    });
    return () => subscription.unsubscribe();
  }, [userId]);

  return state.userId === userId ? state.ids : undefined;
}

type LocalCharacterizations = {
  key?: string;
  items?: QueuedCharacterization[];
  isError: boolean;
};

// Las fichas de estas parcelas que siguen en el dispositivo (pendientes o con error). Se
// actualiza sola cuando la cola cambia.
export function useQueuedCharacterizations(
  userId: string | undefined,
  plotIds: readonly string[],
) {
  const key = userId ? `${userId}:${[...plotIds].sort().join(',')}` : '';
  const [state, setState] = useState<LocalCharacterizations>({
    isError: false,
  });

  useEffect(() => {
    if (!userId) return;
    const ids = key
      .slice(userId.length + 1)
      .split(',')
      .filter(Boolean);
    const subscription = liveQuery(() =>
      listQueuedCharacterizations(userId, ids),
    ).subscribe({
      next: (items) => setState({ key, items, isError: false }),
      error: () => setState({ key, isError: true }),
    });
    return () => subscription.unsubscribe();
  }, [userId, key]);

  // Mientras llega la lectura de estas parcelas no se muestra la de otras.
  const isCurrent = !!userId && state.key === key;
  return {
    items: isCurrent ? state.items : undefined,
    isError: isCurrent && state.isError,
  };
}

type SaveInput = {
  plotId: string;
  fields: CharacterizationFormFields;
  // La ficha pendiente que se corrige, si la hay.
  queued?: QueuedCharacterization;
  // De qué parcela es, para nombrarla en la bandeja.
  context: CharacterizationContext;
  // La versión vigente: la que se leyó del servidor (null si no tenía ficha) o, al corregir un
  // `stale_version`, la que llegó con el error.
  expectedVersion: number | null;
};

// Toda ficha se guarda primero en el dispositivo; con conexión se intenta enviar de inmediato y,
// sin ella, la cola lo hará al volver la red. Corregir una pendiente la reemplaza en la cola.
export const useSaveCharacterization = () =>
  useQueueMutation(
    async (
      userId: string,
      { plotId, fields, queued, context, expectedVersion }: SaveInput,
    ) => {
      if (queued) {
        await resubmitCharacterization(
          userId,
          { ...queued, context },
          fields,
          expectedVersion,
        );
      } else {
        await enqueueCharacterization(
          userId,
          plotId,
          fields,
          expectedVersion,
          undefined,
          context,
        );
      }
      sendWhenOnline(userId);
    },
  );

export const useDiscardCharacterization = () =>
  useQueueMutation((userId: string, plotId: string) =>
    discard(userId, characterizationQueueId(plotId)),
  );
