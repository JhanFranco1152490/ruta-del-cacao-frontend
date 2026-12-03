'use client';

import { useIsOnline } from '@/hooks/use-is-online';

import { useSession, useSessionConfirmed } from '../api';
import { PolicyDialog } from './policy-dialog';

// Pide aceptar la política a una cuenta que no ha aceptado la versión vigente. Solo con el servidor
// respondiendo: sin conexión no se frena el trabajo de campo, y una copia de la sesión que no trae
// el dato cuenta como aceptada. Va al lado de la app, no en su lugar, para no desmontar lo que la
// persona esté llenando.
export function PolicyGate() {
  const { data: user } = useSession();
  const confirmed = useSessionConfirmed();
  const online = useIsOnline();
  if (!confirmed || !online || user?.policy_accepted !== false) return null;
  return <PolicyDialog />;
}
