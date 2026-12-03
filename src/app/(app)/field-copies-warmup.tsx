'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';

import { useHasConnection } from '@/hooks/use-has-connection';
import { useSession } from '@/hooks/use-session';

import { warmFieldCopies } from './warm-field-copies';

// Al abrir la aplicación con conexión, y cada vez que esta vuelve, deja en el dispositivo lo que
// piden las pantallas de campo. No pinta nada.
export function FieldCopiesWarmup() {
  const queryClient = useQueryClient();
  const { data: user } = useSession();
  const hasConnection = useHasConnection();
  // La sesión se vuelve a leer a menudo: solo importa si cambia de persona o si acepta la política.
  const latest = useRef(user);
  useEffect(() => {
    latest.current = user;
  }, [user]);
  const userId = user?.id;
  const accepted = user?.policy_accepted;

  useEffect(() => {
    if (!userId || !hasConnection || !latest.current) return;
    void warmFieldCopies(queryClient, latest.current);
  }, [userId, accepted, hasConnection, queryClient]);

  return null;
}
