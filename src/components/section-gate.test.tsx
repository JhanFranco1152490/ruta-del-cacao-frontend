import { screen } from '@testing-library/react';
import { Sprout } from 'lucide-react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { NAV_ITEMS } from '@/config/navigation';
import { queryKeys } from '@/lib/api/query-keys';
import { PERMISSIONS } from '@/lib/permissions';
import { buildSession } from '@/test/factories';
import { createTestQueryClient, renderWithProviders } from '@/test/render';
import type { NavItem } from '@/types/navigation';

import { SectionGate } from './section-gate';

let pathname = '/';
vi.mock('next/navigation', () => ({ usePathname: () => pathname }));

const items: NavItem[] = [
  {
    href: '/productores',
    label: 'Productores',
    icon: Sprout,
    permission: PERMISSIONS.PRODUCERS_VIEW,
    needsConnection: true,
  },
  {
    href: '/fincas',
    label: 'Fincas',
    icon: Sprout,
    permission: PERMISSIONS.FARMS_VIEW,
  },
  {
    href: '/indicadores',
    label: 'Indicadores',
    icon: Sprout,
    permission: [
      PERMISSIONS.INDICATORS_VIEW_PRODUCER,
      PERMISSIONS.INDICATORS_VIEW_ASSOCIATION,
    ],
  },
];

function renderAt(
  path: string,
  permissions: string[],
  sections: readonly NavItem[] = items,
) {
  pathname = path;
  const queryClient = createTestQueryClient();
  queryClient.setQueryData(queryKeys.session(), buildSession({ permissions }));
  return renderWithProviders(
    <SectionGate items={sections}>
      <p>Contenido</p>
    </SectionGate>,
    { queryClient },
  );
}

const offline = () =>
  vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);

afterEach(() => vi.restoreAllMocks());

describe('SectionGate', () => {
  it('shows a section the person has permission for, on any of its routes', () => {
    renderAt('/fincas/nueva', [PERMISSIONS.FARMS_VIEW]);

    expect(screen.getByText('Contenido')).toBeInTheDocument();
  });

  it('explains instead of showing a section without its permission, even on a child route', () => {
    renderAt('/productores/123', [PERMISSIONS.FARMS_VIEW]);

    expect(
      screen.getByText('No tienes permiso para ver esta sección'),
    ).toBeInTheDocument();
    expect(screen.queryByText('Contenido')).not.toBeInTheDocument();
  });

  it('opens a section that accepts several permissions with any one of them', () => {
    renderAt('/indicadores', [PERMISSIONS.INDICATORS_VIEW_ASSOCIATION]);

    expect(screen.getByText('Contenido')).toBeInTheDocument();
  });

  it('explains instead of showing a section that accepts several permissions to someone with none', () => {
    renderAt('/indicadores', [PERMISSIONS.FARMS_VIEW]);

    expect(
      screen.getByText('No tienes permiso para ver esta sección'),
    ).toBeInTheDocument();
  });

  it('says an office section needs a connection when there is none', () => {
    offline();
    renderAt('/productores', [PERMISSIONS.PRODUCERS_VIEW]);

    expect(
      screen.getByText('Esta sección necesita conexión'),
    ).toBeInTheDocument();
  });

  it('keeps a field section usable without a connection', () => {
    offline();
    renderAt('/fincas', [PERMISSIONS.FARMS_VIEW]);

    expect(screen.getByText('Contenido')).toBeInTheDocument();
  });

  it('lets a route outside the registry through', () => {
    renderAt('/panel', []);

    expect(screen.getByText('Contenido')).toBeInTheDocument();
  });
});

// Con el registro real de secciones: cada pantalla que se usa en campo, o que guarda una copia en el
// dispositivo, abre sin conexión y dice ella misma lo que no puede mostrar.
describe('SectionGate with the app sections, without a connection', () => {
  const everyPermission = Object.values(PERMISSIONS);

  it.each([
    '/actividades/realizar',
    '/sanidad',
    '/sanidad/monitoreo',
    '/cosechas/registrar',
    '/lotes/detalle',
    '/fermentacion/volteo',
    '/secado/bitacora',
  ])('opens %s', (path) => {
    offline();
    renderAt(path, everyPermission, NAV_ITEMS);

    expect(screen.getByText('Contenido')).toBeInTheDocument();
  });

  it.each([
    '/productores',
    '/productores/nuevo',
    '/lotes',
    '/reportes',
    '/usuarios',
    '/roles',
  ])('says %s needs a connection', (path) => {
    offline();
    renderAt(path, everyPermission, NAV_ITEMS);

    expect(
      screen.getByText('Esta sección necesita conexión'),
    ).toBeInTheDocument();
  });
});
