import { useRouter } from 'next/navigation';

import { HOME_PATH, SIGN_IN_PATH } from '@/config/routes';

import { useLogout } from './api';

// Cerrar sesión y salir de la pantalla. El inicio de sesión no abre sin conexión: en ese caso se va
// a la entrada, que sí, y la guardia explica que la sesión quedó cerrada en el dispositivo.
export function useSignOut() {
  const router = useRouter();
  const logout = useLogout();
  return {
    signOut: () =>
      logout.mutate(undefined, {
        onSuccess: (closedOn) =>
          router.replace(closedOn === 'device' ? HOME_PATH : SIGN_IN_PATH),
      }),
    isPending: logout.isPending,
    isError: logout.isError,
  };
}
