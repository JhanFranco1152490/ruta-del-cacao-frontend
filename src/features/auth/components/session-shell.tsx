'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type ReactNode } from 'react';

import { AccountMenu } from '@/components/layout/account-menu';
import { AppHeader } from '@/components/layout/app-header';
import { AppShell } from '@/components/layout/app-shell';
import { MobileNav } from '@/components/layout/mobile-nav';
import { NavList } from '@/components/layout/nav-list';
import { SidebarToggle } from '@/components/layout/sidebar-toggle';
import { useSidebarVisibility } from '@/components/layout/use-sidebar-visibility';
import { SectionGate } from '@/components/section-gate';
import type { QueueView } from '@/components/sync-tray/queue-view';
import { SyncTray } from '@/components/sync-tray/sync-tray';
import { NAV_ITEMS, visibleNavItems } from '@/config/navigation';
import { HOME_PATH, SIGN_IN_PATH } from '@/config/routes';
import { queryKeys } from '@/lib/api/query-keys';
import { useQueueItems } from '@/hooks/use-queue-items';
import { useNotifyAfterSync } from '@/hooks/use-notify-after-sync';
import { useNotifyAssignedCodes } from '@/hooks/use-notify-assigned-codes';
import { useNotifyDeviations } from '@/hooks/use-notify-deviations';
import { useNotifyRejected } from '@/hooks/use-notify-rejected';
import { useRefreshAfterSync } from '@/hooks/use-refresh-after-sync';
import { useSectionTitle } from '@/hooks/use-section-title';
import { useSyncStatus } from '@/hooks/use-sync-status';
import { fullName } from '@/lib/format/person-name';
import { runOfflineBootstrap } from '@/lib/offline/bootstrap';
import { recordLogin } from '@/lib/offline/session-clock';
import { saveSessionSnapshot } from '@/lib/offline/session-snapshot';

import { useLogout, useSession, useSessionConfirmed } from '../api';
import { AccountDialog } from './account-dialog';
import { NoFarmNotice } from './no-farm-notice';

// Conecta el marco con la sesión: menú según los permisos, cuenta, bandeja del dispositivo y la
// comprobación de permiso y conexión de cada sección.
export function SessionShell({
  children,
  queueViews = [],
  headerActions,
}: {
  children: ReactNode;
  // Cómo se ve cada recurso en la bandeja de registros del dispositivo.
  queueViews?: readonly QueueView[];
  // Lo que otros dominios ponen en la cabecera (la campana), entre la bandeja y la cuenta.
  headerActions?: ReactNode;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: user } = useSession();
  const confirmed = useSessionConfirmed();
  const logout = useLogout();
  const sidebar = useSidebarVisibility();
  const [accountOpen, setAccountOpen] = useState(false);
  const [trayOpen, setTrayOpen] = useState(false);
  const syncStatus = useSyncStatus(user?.id);
  const queueItems = useQueueItems(user?.id);
  const items = visibleNavItems(NAV_ITEMS, user?.permissions, {
    ownProducer: !!user?.producer_id,
  });
  useRefreshAfterSync();
  useSectionTitle();
  useNotifyAfterSync();
  useNotifyAssignedCodes();
  useNotifyDeviations();
  useNotifyRejected(queueViews, () => setTrayOpen(true));

  // Toca el reloj de sesión y guarda la copia del dispositivo cada vez que el servidor confirma
  // la sesión (no solo cuando se escribe la contraseña): la sesión se renueva sola en segundo
  // plano, así que exigir un inicio de sesión explícito para seguir contando la ventana offline
  // purgaría el trabajo de alguien que sigue activo a diario. Con la copia del dispositivo no:
  // la copia no puede renovarse a sí misma. Si cambiaron las fincas de la cuenta, lo que se
  // leyó de las anteriores se vuelve a pedir: el servidor ya no lo devuelve igual.
  useEffect(() => {
    if (!user || !confirmed) return;
    void recordLogin(user.id);
    void saveSessionSnapshot(user).then((farmsChanged) => {
      if (!farmsChanged) return;
      const [session] = queryKeys.session();
      void queryClient.invalidateQueries({
        predicate: ({ queryKey }) => queryKey[0] !== session,
      });
    });
  }, [user, confirmed, queryClient]);

  // Arranca el motor offline con la sesión activa: purga lo huérfano, procesa lo pendiente y
  // vuelve a intentar cuando regresa la conexión o el Service Worker avisa que corrió una
  // sincronización en segundo plano.
  useEffect(() => {
    const userId = user?.id;
    if (!userId) return;

    void runOfflineBootstrap(userId);

    const onOnline = () => void runOfflineBootstrap(userId);
    window.addEventListener('online', onOnline);

    const onMessage = (event: MessageEvent) => {
      if (event.data?.type === 'cacao-sync') void runOfflineBootstrap(userId);
    };
    navigator.serviceWorker?.addEventListener('message', onMessage);

    return () => {
      window.removeEventListener('online', onOnline);
      navigator.serviceWorker?.removeEventListener('message', onMessage);
    };
    // `confirmed` también: cuando el servidor vuelve a responder (sin que el navegador avise que
    // volvió la red, como en un wifi que recupera internet), se envía lo pendiente.
  }, [user?.id, confirmed]);

  return (
    <AppShell
      header={
        <AppHeader
          actions={
            <>
              <SyncTray
                status={syncStatus}
                items={queueItems}
                onOpenChange={setTrayOpen}
                open={trayOpen}
                views={queueViews}
              />
              {headerActions}
              <AccountMenu
                label={user && (fullName(user) || user.email)}
                isLoggingOut={logout.isPending}
                onOpenAccount={() => setAccountOpen(true)}
                onLogout={() =>
                  logout.mutate(undefined, {
                    // El inicio de sesión no abre sin conexión: se va a la entrada, que sí, y la
                    // guardia explica que la sesión quedó cerrada en el dispositivo.
                    onSuccess: (closedOn) =>
                      router.replace(
                        closedOn === 'device' ? HOME_PATH : SIGN_IN_PATH,
                      ),
                  })
                }
              />
            </>
          }
          logoutFailed={logout.isError}
          mobileNav={<MobileNav items={items} />}
          sidebarToggle={
            items.length > 0 && (
              <SidebarToggle
                hidden={sidebar.hidden}
                onToggle={sidebar.toggle}
              />
            )
          }
        />
      }
      sidebar={<NavList items={items} />}
      sidebarHidden={sidebar.hidden}
    >
      {user && <NoFarmNotice user={user} />}
      <SectionGate items={NAV_ITEMS}>{children}</SectionGate>
      {user && (
        <AccountDialog
          user={user}
          open={accountOpen}
          onOpenChange={setAccountOpen}
        />
      )}
    </AppShell>
  );
}
