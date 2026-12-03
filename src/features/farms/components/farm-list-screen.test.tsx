import { cleanup, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { onlineManager } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { useIsDesktop } from '@/hooks/use-is-desktop';
import { queryKeys } from '@/lib/api/query-keys';
import { getOfflineDb } from '@/lib/offline/db';
import { recordLogin } from '@/lib/offline/session-clock';
import { PERMISSIONS } from '@/lib/permissions';
import {
  apiError,
  buildFarm,
  buildFarmMapPoint,
  buildPage,
  buildProducer,
  buildSession,
} from '@/test/factories';
import {
  apiUrl,
  farmMapCountsHandler,
  farmMapPointsHandler,
  farmsHandler,
  municipalitiesHandler,
} from '@/test/handlers';
import { createTestQueryClient, renderWithProviders } from '@/test/render';
import { pick } from '@/test/search-select';
import { server } from '@/test/server';

import { enqueueFarmCreate, enqueueFarmUpdate } from '../farm-queue';
import type { FarmFormValues } from '../schemas';
vi.mock('@/hooks/use-is-desktop', () => ({ useIsDesktop: vi.fn() }));

import { FarmListScreen } from './farm-list-screen';

const farm: FarmFormValues = {
  name: 'La Esperanza',
  municipality_id: '54001',
  details: 'Vereda El Pórtico, km 4',
  area_hectares: '12.50',
  altitude_masl: '950',
  latitude: '7.8234567',
  longitude: '-72.5123456',
};

let userId: string;

beforeEach(async () => {
  userId = `farm-list-${crypto.randomUUID()}`;
  vi.mocked(useIsDesktop).mockReturnValue(true);
  // La app lo registra cada vez que el servidor confirma la sesión.
  await recordLogin(userId);
  server.use(
    municipalitiesHandler(),
    farmsHandler(),
    farmMapCountsHandler(),
    farmMapPointsHandler(),
  );
});

function renderScreen({
  permissions = [PERMISSIONS.FARMS_VIEW, PERMISSIONS.FARMS_ADD] as string[],
  searchParams = '',
  // `null`: una cuenta de la asociación, sin productor.
  producerId = 'p1' as string | null,
  queryClient = createTestQueryClient(),
} = {}) {
  queryClient.setQueryData(
    queryKeys.session(),
    buildSession({ id: userId, permissions, producer_id: producerId }),
  );
  return renderWithProviders(<FarmListScreen />, { queryClient, searchParams });
}

const farmCards = async () =>
  within(await screen.findByRole('list', { name: 'Fincas' })).getAllByRole(
    'article',
  );

type User = ReturnType<typeof userEvent.setup>;

// Las acciones que no se hacen a diario van en el menú «⋯» de la tarjeta.
const openMenu = (user: User, card: HTMLElement) =>
  user.click(within(card).getByRole('button', { name: /^Más acciones de/ }));

async function chooseFromMenu(user: User, card: HTMLElement, name: string) {
  await openMenu(user, card);
  await user.click(await screen.findByRole('menuitem', { name }));
}

describe('FarmListScreen', () => {
  it('invites to register the first farm when there are none', async () => {
    renderScreen();

    expect(
      await screen.findByText('Aún no tienes fincas registradas'),
    ).toBeInTheDocument();
    expect(
      screen.getAllByRole('link', { name: 'Registrar finca' })[0],
    ).toHaveAttribute('href', '/fincas/nueva');
  });

  it('hides the register action without the add permission', async () => {
    renderScreen({ permissions: [PERMISSIONS.FARMS_VIEW] });

    await screen.findByText('Aún no tienes fincas registradas');
    expect(
      screen.queryByRole('link', { name: 'Registrar finca' }),
    ).not.toBeInTheDocument();
  });

  // La asociación consulta las fincas de los productores: no son suyas ni le toca registrarlas.
  it('speaks of the producers farms to the association', async () => {
    renderScreen({ permissions: [PERMISSIONS.FARMS_VIEW], producerId: null });

    expect(
      await screen.findByText('Aún no hay fincas registradas'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'Fincas' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Consulta las fincas de los productores de la asociación.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(/tus fincas/)).not.toBeInTheDocument();
  });

  it('saves every farm on the device when they do not fit in one page', async () => {
    const sizes: (string | null)[] = [];
    server.use(
      http.get(apiUrl('/api/farms'), ({ request }) => {
        const size = new URL(request.url).searchParams.get('page_size');
        sizes.push(size);
        return HttpResponse.json({
          ...buildPage([buildFarm({ id: 's1', name: 'La Esperanza' })]),
          count: 25,
        });
      }),
    );

    renderScreen();

    await waitFor(async () =>
      expect(
        await getOfflineDb(userId).cache.get('farms:directory:'),
      ).toBeDefined(),
    );
    expect(sizes).toContain('100');
  });

  it('lists the farms saved on the device, sorted by name, as pending', async () => {
    await enqueueFarmCreate(userId, 'f1', { ...farm, name: 'Villa Rosa' });
    await enqueueFarmCreate(userId, 'f2', farm);
    renderScreen();

    const cards = await farmCards();
    expect(
      cards.map((card) => within(card).getByRole('heading').textContent),
    ).toEqual(['La Esperanza', 'Villa Rosa']);
    expect(await within(cards[0]).findByText('Cúcuta')).toBeInTheDocument();
    expect(
      within(cards[0]).getByText('Vereda El Pórtico, km 4'),
    ).toBeInTheDocument();
    expect(within(cards[0]).getByText('12.50 ha')).toBeInTheDocument();
    expect(
      within(cards[0]).getByText('Pendiente de sincronización'),
    ).toBeInTheDocument();
  });

  it('marks the farms that are still waiting to be synchronized', async () => {
    await enqueueFarmCreate(userId, 'f1', farm);
    renderScreen();

    const [card] = await farmCards();
    expect(
      within(card).getByText('Pendiente de sincronización'),
    ).toBeInTheDocument();
  });

  it('shows why a farm could not be synchronized', async () => {
    await enqueueFarmCreate(userId, 'f1', farm);
    await getOfflineDb(userId).queue.update('f1', {
      status: 'error',
      errorMessage: 'Ya existe una finca con este nombre.',
    });
    renderScreen();

    const [card] = await farmCards();
    expect(within(card).getByText('Pendiente con error')).toBeInTheDocument();
    expect(
      within(card).getByText('Ya existe una finca con este nombre.'),
    ).toBeInTheDocument();
  });

  it('lets a pending farm be corrected but not discarded', async () => {
    await enqueueFarmCreate(userId, 'f1', farm);
    renderScreen();

    const [card] = await farmCards();
    expect(
      within(card).getByRole('link', { name: 'Corregir La Esperanza' }),
    ).toHaveAttribute('href', '/fincas/editar?id=f1');
    expect(
      within(card).queryByRole('button', { name: /^Más acciones de/ }),
    ).not.toBeInTheDocument();
  });

  it('discards a failed farm only after explicit confirmation', async () => {
    const user = userEvent.setup();
    await enqueueFarmCreate(userId, 'f1', farm);
    await getOfflineDb(userId).queue.update('f1', { status: 'error' });
    renderScreen();

    const [card] = await farmCards();
    await chooseFromMenu(user, card, 'Descartar');
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(await getOfflineDb(userId).queue.get('f1')).toBeDefined();

    await chooseFromMenu(user, card, 'Descartar');
    expect(
      screen.getByRole('heading', {
        name: '¿Descartar la finca La Esperanza?',
      }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Descartar finca' }));

    expect(
      await screen.findByText('Aún no tienes fincas registradas'),
    ).toBeInTheDocument();
    expect(await getOfflineDb(userId).queue.get('f1')).toBeUndefined();
  });

  it('shows no queue actions without the add permission', async () => {
    await enqueueFarmCreate(userId, 'f1', farm);
    renderScreen({ permissions: [PERMISSIONS.FARMS_VIEW] });

    const [card] = await farmCards();
    expect(
      within(card).queryByRole('link', { name: /Corregir|Editar/ }),
    ).not.toBeInTheDocument();
    expect(
      within(card).getByRole('link', { name: 'Ver detalle de La Esperanza' }),
    ).toHaveAttribute('href', '/fincas/detalle?id=f1');
  });

  it('searches device farms by name only, without accents, and explains an empty result', async () => {
    const user = userEvent.setup();
    await enqueueFarmCreate(userId, 'f1', farm);
    await enqueueFarmCreate(userId, 'f2', {
      ...farm,
      name: 'El Porvenir',
      municipality_id: '54518',
      details: '',
    });
    renderScreen({ searchParams: '?buscar=ESPERANZA' });

    expect(await farmCards()).toHaveLength(1);
    expect(screen.getByText('La Esperanza')).toBeInTheDocument();

    // El municipio tiene su propio filtro y los detalles no son criterio de búsqueda.
    const search = screen.getByLabelText('Buscar finca');
    for (const term of ['cucuta', 'portico']) {
      await user.clear(search);
      await user.type(search, term);
      expect(
        await screen.findByText('No hay fincas que coincidan'),
      ).toBeInTheDocument();
    }
  });

  it('does not show farms saved by another person on the same device', async () => {
    await enqueueFarmCreate(`other-${crypto.randomUUID()}`, 'f9', farm);
    renderScreen();

    expect(
      await screen.findByText('Aún no tienes fincas registradas'),
    ).toBeInTheDocument();
  });

  it('leaves the connection state to the header', async () => {
    renderScreen();

    await screen.findByText('Aún no tienes fincas registradas');
    expect(screen.queryByText('Con conexión')).not.toBeInTheDocument();
  });

  it('lists the farms from the server with their state and actions', async () => {
    server.use(
      farmsHandler([
        buildFarm({
          id: 's1',
          code: 'F04',
          name: 'El Porvenir',
          is_active: false,
        }),
      ]),
    );
    renderScreen({
      permissions: [PERMISSIONS.FARMS_VIEW, PERMISSIONS.FARMS_CHANGE],
    });

    const [card] = await farmCards();
    expect(within(card).getByText('F04 · El Porvenir')).toBeInTheDocument();
    expect(within(card).getByText('Inactiva')).toBeInTheDocument();
    expect(
      within(card).getByRole('link', { name: 'Ver detalle de El Porvenir' }),
    ).toHaveAttribute('href', '/fincas/detalle?id=s1');
    // Lo que no se hace a diario va en el menú de la tarjeta, no a la vista.
    expect(
      within(card).queryByRole('link', { name: /Editar/ }),
    ).not.toBeInTheDocument();
    await openMenu(userEvent.setup(), card);
    expect(
      await screen.findByRole('menuitem', { name: 'Editar' }),
    ).toHaveAttribute('href', '/fincas/editar?id=s1');
    expect(
      screen.getByRole('menuitem', { name: 'Activar' }),
    ).toBeInTheDocument();
  });

  it('shows a pending edit instead of the outdated server copy', async () => {
    server.use(farmsHandler([buildFarm({ id: 's1', name: 'Nombre viejo' })]));
    await enqueueFarmUpdate(userId, 's1', { ...farm, name: 'Nombre nuevo' }, 1);
    renderScreen();

    const cards = await farmCards();
    expect(cards).toHaveLength(1);
    expect(within(cards[0]).getByText('Nombre nuevo')).toBeInTheDocument();
    expect(
      within(cards[0]).getByText('Pendiente de sincronización'),
    ).toBeInTheDocument();
  });

  it('deactivates a server farm with the version it read', async () => {
    const user = userEvent.setup();
    const bodies: unknown[] = [];
    server.use(
      farmsHandler([buildFarm({ id: 's1', version: 3 })]),
      http.patch(apiUrl('/api/farms/s1'), async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json(
          buildFarm({ id: 's1', version: 4, is_active: false }),
        );
      }),
    );
    renderScreen({
      permissions: [PERMISSIONS.FARMS_VIEW, PERMISSIONS.FARMS_CHANGE],
    });

    const [card] = await farmCards();
    await chooseFromMenu(user, card, 'Desactivar');
    await user.click(screen.getByRole('button', { name: 'Desactivar finca' }));

    await waitFor(() =>
      expect(bodies).toEqual([{ is_active: false, expected_version: 3 }]),
    );
  });

  it('explains a stale version when changing the state', async () => {
    const user = userEvent.setup();
    server.use(
      farmsHandler([buildFarm({ id: 's1' })]),
      http.patch(apiUrl('/api/farms/s1'), () =>
        apiError(409, 'stale_version', 'La finca cambió.'),
      ),
    );
    renderScreen({
      permissions: [PERMISSIONS.FARMS_VIEW, PERMISSIONS.FARMS_CHANGE],
    });

    const [card] = await farmCards();
    await chooseFromMenu(user, card, 'Desactivar');
    await user.click(screen.getByRole('button', { name: 'Desactivar finca' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Alguien cambió esta finca mientras tanto.',
    );
  });

  it('keeps showing the farms on the device when the server cannot be reached', async () => {
    server.use(http.get(apiUrl('/api/farms'), () => HttpResponse.error()));
    await enqueueFarmCreate(userId, 'f1', farm);
    renderScreen();

    expect(
      await screen.findByText(/No fue posible cargar tus fincas del servidor/),
    ).toBeInTheDocument();
    expect(await farmCards()).toHaveLength(1);
  });

  // Se carga la lista con red, se cierra la pantalla y se vuelve a abrir cuando ya no responde.
  async function loadThenLoseConnection() {
    server.use(farmsHandler([buildFarm({ id: 's1', name: 'El Mirador' })]));
    renderScreen();
    await farmCards();
    cleanup();
    server.use(http.get(apiUrl('/api/farms'), () => HttpResponse.error()));
  }

  it('shows the farms of the last visit, with their date, when the server cannot be reached', async () => {
    await loadThenLoseConnection();
    renderScreen();

    const [card] = await farmCards();
    expect(card).toHaveTextContent('El Mirador');
    expect(
      screen.getByText(/Sin conexión: estás viendo la copia del/),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/No fue posible cargar tus fincas/),
    ).not.toBeInTheDocument();
  });

  it('searches inside the saved farms without a connection', async () => {
    await loadThenLoseConnection();
    renderScreen({ searchParams: '?buscar=mirador' });
    expect(await farmCards()).toHaveLength(1);
    cleanup();

    renderScreen({ searchParams: '?buscar=esperanza' });
    expect(
      await screen.findByText('No hay fincas que coincidan'),
    ).toBeInTheDocument();
  });

  it('asks the server again every two minutes while visible', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const requests: URLSearchParams[] = [];
      server.use(farmsHandler([], requests));
      renderScreen();
      await screen.findByText('Aún no tienes fincas registradas');
      const before = requests.length;

      await vi.advanceTimersByTimeAsync(120_000);

      await waitFor(() => expect(requests.length).toBeGreaterThan(before));
    } finally {
      vi.useRealTimers();
    }
  });

  it('sends the search to the server', async () => {
    const requests: URLSearchParams[] = [];
    server.use(farmsHandler([], requests));
    renderScreen({ searchParams: '?buscar=cucuta' });

    await screen.findByText('No hay fincas que coincidan');
    expect(requests.at(-1)?.get('search')).toBe('cucuta');
  });

  describe('without connection', () => {
    beforeEach(() => onlineManager.setOnline(false));
    // Desmontar antes de reconectar: si no, lo que quedó en pausa se reanuda al volver la red y
    // hace peticiones cuando el test ya terminó.
    afterEach(() => {
      cleanup();
      onlineManager.setOnline(true);
    });

    it('shows the farms on the device instead of loading forever', async () => {
      server.use(http.get(apiUrl('/api/farms'), () => HttpResponse.error()));
      // Como en la app: tras el primer fallo el reintento queda en pausa hasta que vuelva la red.
      const queryClient = createTestQueryClient();
      queryClient.setDefaultOptions({
        queries: { retry: 1, retryDelay: 0 },
      });
      await enqueueFarmCreate(userId, 'f1', farm);
      renderScreen({ queryClient });

      expect(
        await screen.findByText(/Sin conexión: se muestran solo las fincas/),
      ).toBeInTheDocument();
      expect(await farmCards()).toHaveLength(1);
      expect(
        screen.queryByRole('status', { name: 'Cargando fincas' }),
      ).not.toBeInTheDocument();
    });
  });
});

describe('FarmListScreen map', () => {
  it('starts with the map hidden on a phone so the list comes first, and shows it on demand', async () => {
    vi.mocked(useIsDesktop).mockReturnValue(false);
    const user = userEvent.setup();
    server.use(
      farmMapCountsHandler([
        { municipality_id: '54001', farm_count: 1 },
        { municipality_id: '54518', farm_count: 1 },
      ]),
    );
    renderScreen({ searchParams: '?vista=municipios' });

    await screen.findByText('Mapa y resumen ocultos');
    expect(
      screen.queryByRole('list', { name: 'Municipios del mapa' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mostrar mapa' }));

    expect(
      await screen.findByRole('list', { name: 'Municipios del mapa' }),
    ).toBeInTheDocument();
  });

  it('hides the summary together with the map, and brings both back', async () => {
    const user = userEvent.setup();
    server.use(
      farmMapCountsHandler([
        { municipality_id: '54001', farm_count: 1 },
        { municipality_id: '54518', farm_count: 1 },
      ]),
    );
    renderScreen({ searchParams: '?vista=municipios' });
    expect(
      await screen.findByRole('complementary', { name: 'Resumen de fincas' }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ocultar mapa' }));

    expect(screen.getByText('Mapa y resumen ocultos')).toBeInTheDocument();
    expect(
      screen.queryByRole('complementary', { name: 'Resumen de fincas' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mostrar mapa' }));

    expect(
      await screen.findByRole('complementary', { name: 'Resumen de fincas' }),
    ).toBeInTheDocument();
  });

  it('shows the map from the start on a wide screen', async () => {
    server.use(
      farmMapCountsHandler([
        { municipality_id: '54001', farm_count: 1 },
        { municipality_id: '54518', farm_count: 1 },
      ]),
    );
    renderScreen({ searchParams: '?vista=municipios' });

    expect(
      await screen.findByRole('list', { name: 'Municipios del mapa' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Mapa y resumen ocultos'),
    ).not.toBeInTheDocument();
  });

  it('applies the search box to the map too', async () => {
    const countRequests: URLSearchParams[] = [];
    server.use(farmMapCountsHandler([], countRequests));
    renderScreen({ searchParams: '?buscar=porvenir&vista=municipios' });

    await screen.findByRole('list', { name: 'Municipios del mapa' });
    expect(countRequests.at(-1)?.get('search')).toBe('porvenir');
  });

  it('counts every farm per municipality, including the ones saved on the device', async () => {
    server.use(
      farmMapCountsHandler([
        { municipality_id: '54001', farm_count: 3 },
        { municipality_id: '54518', farm_count: 1 },
      ]),
    );
    await enqueueFarmCreate(userId, 'f1', farm);
    renderScreen({ searchParams: '?vista=municipios' });

    const map = await screen.findByRole('list', {
      name: 'Municipios del mapa',
    });
    await waitFor(() => expect(map).toHaveTextContent('54001: 4'));
    expect(
      screen.getByText('Norte de Santander · 5 fincas'),
    ).toBeInTheDocument();
  });

  it('enters a municipality and lists only its farms', async () => {
    const user = userEvent.setup();
    const farmRequests: URLSearchParams[] = [];
    const pointRequests: URLSearchParams[] = [];
    server.use(
      farmMapCountsHandler([
        { municipality_id: '54001', farm_count: 1 },
        { municipality_id: '54518', farm_count: 1 },
      ]),
      farmsHandler([], farmRequests),
      farmMapPointsHandler(
        [buildFarmMapPoint({ id: 's1', name: 'El Porvenir' })],
        pointRequests,
      ),
    );
    renderScreen({ searchParams: '?vista=municipios' });

    await user.click(await screen.findByRole('button', { name: '54001: 1' }));

    expect(
      await screen.findByText('Municipio del mapa: 54001'),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(farmRequests.at(-1)?.get('municipality')).toBe('54001'),
    );
    expect(pointRequests.at(-1)?.get('municipality')).toBe('54001');
    expect(
      await screen.findByRole('button', { name: /El Porvenir/ }),
    ).toBeInTheDocument();
  });

  it('enters the only municipality on the map without filtering the list', async () => {
    const farmRequests: URLSearchParams[] = [];
    server.use(
      farmMapCountsHandler([{ municipality_id: '54001', farm_count: 2 }]),
      farmsHandler([], farmRequests),
    );
    renderScreen({ searchParams: '?vista=municipios' });

    expect(
      await screen.findByText('Municipio del mapa: 54001'),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('combobox', { name: 'Filtrar por municipio' }),
    ).toHaveValue('Todos los municipios');
    expect(farmRequests.every((request) => !request.has('municipality'))).toBe(
      true,
    );
  });

  it('goes back to every municipality without entering again', async () => {
    const user = userEvent.setup();
    server.use(
      farmMapCountsHandler([{ municipality_id: '54001', farm_count: 2 }]),
    );
    renderScreen({ searchParams: '?vista=municipios' });

    // Un solo municipio con fincas: entra directo.
    expect(
      await screen.findByText('Municipio del mapa: 54001'),
    ).toBeInTheDocument();
    await user.click(
      screen.getByRole('button', { name: 'Volver a municipios' }),
    );

    expect(
      await screen.findByRole('list', { name: 'Municipios del mapa' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByText('Municipio del mapa: 54001'),
    ).not.toBeInTheDocument();
  });

  it('shows a farm on the map from its card', async () => {
    const user = userEvent.setup();
    server.use(
      farmsHandler([buildFarm({ id: 's1', name: 'El Porvenir' })]),
      farmMapPointsHandler([
        buildFarmMapPoint({ id: 's1', name: 'El Porvenir' }),
      ]),
    );
    renderScreen({ searchParams: '?municipio=54001&vista=municipios' });

    await user.click(
      await screen.findByRole('button', { name: 'Ver El Porvenir en el mapa' }),
    );

    expect(await screen.findByText('Enfocada: s1')).toBeInTheDocument();
  });

  it('filters the list and the map by municipality from the select', async () => {
    const farmRequests: URLSearchParams[] = [];
    server.use(
      farmMapCountsHandler([
        { municipality_id: '54001', farm_count: 1 },
        { municipality_id: '54518', farm_count: 1 },
      ]),
      farmsHandler([], farmRequests),
    );
    renderScreen({ searchParams: '?vista=municipios' });

    await pick('Filtrar por municipio', 'Pamplona');

    expect(
      await screen.findByText('Municipio del mapa: 54518'),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(farmRequests.at(-1)?.get('municipality')).toBe('54518'),
    );
  });

  it('names the producer of each farm for the association', async () => {
    server.use(
      farmMapPointsHandler([buildFarmMapPoint({ name: 'El Porvenir' })]),
    );
    renderScreen({ searchParams: '?municipio=54001', producerId: null });

    expect(
      await screen.findByRole('button', {
        name: 'El Porvenir (ok) Activa · Ana Rojas',
      }),
    ).toBeInTheDocument();
  });

  it('does not name the producer to the producer itself', async () => {
    server.use(
      farmMapPointsHandler([buildFarmMapPoint({ name: 'El Porvenir' })]),
    );
    renderScreen({ searchParams: '?municipio=54001' });

    expect(
      await screen.findByRole('button', { name: 'El Porvenir (ok) Activa' }),
    ).toBeInTheDocument();
  });

  it('keeps the list when the map data cannot load', async () => {
    server.use(
      http.get(apiUrl('/api/farms/map/municipalities'), () =>
        apiError(500, 'internal_error'),
      ),
      farmsHandler([buildFarm({ name: 'El Porvenir' })]),
    );
    renderScreen({ searchParams: '?vista=municipios' });

    expect(
      await screen.findByText(
        'No fue posible cargar el mapa. La lista sigue disponible.',
      ),
    ).toBeInTheDocument();
    expect(await farmCards()).toHaveLength(1);
  });
});

describe('FarmListScreen for the association', () => {
  const producerId = '33333333-3333-4333-8333-333333333333';
  const associationPermissions = [
    PERMISSIONS.FARMS_VIEW,
    PERMISSIONS.PRODUCERS_VIEW,
  ];
  const producerListItem = {
    id: producerId,
    member_code: 'PROD-000007',
    document_type: 'CC',
    identity_document: '1234567890',
    first_name: 'Ana',
    last_name: 'Prueba',
    municipality_code: '54001',
    status: 'active',
  };

  beforeEach(() => {
    server.use(
      http.get(apiUrl('/api/producers'), () =>
        HttpResponse.json(buildPage([producerListItem])),
      ),
      http.get(apiUrl(`/api/producers/${producerId}`), () =>
        HttpResponse.json(
          buildProducer({
            id: producerId,
            first_name: 'Ana',
            last_name: 'Prueba',
            member_code: 'PROD-000007',
          }),
        ),
      ),
    );
  });

  it('shows every producer until one is typed and chosen, then narrows list and map', async () => {
    const user = userEvent.setup();
    const farmRequests: URLSearchParams[] = [];
    const countRequests: URLSearchParams[] = [];
    const producerSearches: (string | null)[] = [];
    server.use(
      farmsHandler([], farmRequests),
      farmMapCountsHandler([], countRequests),
      http.get(apiUrl('/api/producers'), ({ request }) => {
        producerSearches.push(new URL(request.url).searchParams.get('search'));
        return HttpResponse.json(buildPage([producerListItem]));
      }),
    );
    renderScreen({
      permissions: associationPermissions,
      producerId: null,
      searchParams: '?vista=municipios',
    });

    const combobox = await screen.findByLabelText('Filtrar por productor');
    expect(combobox).toHaveAttribute(
      'placeholder',
      'Productor: nombre, documento o código',
    );
    await waitFor(() => expect(farmRequests.length).toBeGreaterThan(0));
    expect(farmRequests.at(-1)?.has('producer')).toBe(false);

    await user.type(combobox, 'PROD-7');
    await waitFor(() => expect(producerSearches.at(-1)).toBe('PROD-7'));
    await user.click(
      await screen.findByRole('option', { name: 'Ana Prueba · PROD-000007' }),
    );

    await waitFor(() =>
      expect(farmRequests.at(-1)?.get('producer')).toBe(producerId),
    );
    await waitFor(() =>
      expect(countRequests.at(-1)?.get('producer')).toBe(producerId),
    );
  });

  it('reads the farms of the chosen producer', async () => {
    const farmRequests: URLSearchParams[] = [];
    server.use(
      farmsHandler([buildFarm({ name: 'El Porvenir' })], farmRequests),
    );
    renderScreen({
      permissions: associationPermissions,
      producerId: null,
      searchParams: `?productor=${producerId}`,
    });

    expect(await farmCards()).toHaveLength(1);
    expect(farmRequests.at(-1)?.get('producer')).toBe(producerId);
  });

  it('only lets the association look, never manage', async () => {
    server.use(farmsHandler([buildFarm({ name: 'El Porvenir' })]));
    renderScreen({ permissions: associationPermissions, producerId: null });

    expect(await farmCards()).toHaveLength(1);
    expect(
      screen.queryByRole('link', { name: /Registrar finca/ }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Ver detalle de El Porvenir' }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /^Más acciones de/ }),
    ).not.toBeInTheDocument();
  });

  it('is not offered to a producer', async () => {
    renderScreen({
      permissions: [...associationPermissions, PERMISSIONS.FARMS_ADD],
    });

    await screen.findByText('Aún no tienes fincas registradas');
    expect(
      screen.queryByLabelText('Filtrar por productor'),
    ).not.toBeInTheDocument();
  });
});

describe('FarmListScreen free map', () => {
  it('opens the free map with every farm for a producer', async () => {
    const pointRequests: URLSearchParams[] = [];
    server.use(
      farmMapPointsHandler(
        [buildFarmMapPoint({ name: 'El Porvenir' })],
        pointRequests,
      ),
    );
    renderScreen();

    expect(await screen.findByText('Mapa libre')).toBeInTheDocument();
    expect(
      await screen.findByRole('button', { name: 'El Porvenir (ok) Activa' }),
    ).toBeInTheDocument();
    expect(pointRequests.at(-1)?.has('municipality')).toBe(false);
  });

  it('opens the municipality map for the association', async () => {
    renderScreen({ producerId: null });

    expect(
      await screen.findByRole('list', { name: 'Municipios del mapa' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Por municipios' }),
    ).toHaveAttribute('aria-pressed', 'true');
  });

  it('switches to the free map keeping the list filters', async () => {
    const user = userEvent.setup();
    const pointRequests: URLSearchParams[] = [];
    server.use(farmMapPointsHandler([], pointRequests));
    renderScreen({ producerId: null, searchParams: '?municipio=54001' });
    // Con el mapa ya cargado: mientras carga, el botón se reemplaza y un clic en ese instante se
    // pierde.
    await screen.findByText('Municipio del mapa: 54001');

    await user.click(screen.getByRole('button', { name: 'Libre' }));

    expect(await screen.findByText('Mapa libre')).toBeInTheDocument();
    await waitFor(() =>
      expect(pointRequests.at(-1)?.get('municipality')).toBe('54001'),
    );
  });

  it('applies the search box to the free map', async () => {
    const pointRequests: URLSearchParams[] = [];
    server.use(farmMapPointsHandler([], pointRequests));
    renderScreen({ searchParams: '?buscar=porvenir' });

    await screen.findByText('Mapa libre');
    await waitFor(() =>
      expect(pointRequests.at(-1)?.get('search')).toBe('porvenir'),
    );
  });

  it('shows a farm on the free map without filtering the list', async () => {
    const user = userEvent.setup();
    const farmRequests: URLSearchParams[] = [];
    server.use(
      farmsHandler(
        [buildFarm({ id: 's1', name: 'El Porvenir' })],
        farmRequests,
      ),
      farmMapPointsHandler([
        buildFarmMapPoint({ id: 's1', name: 'El Porvenir' }),
      ]),
    );
    renderScreen();

    await user.click(
      await screen.findByRole('button', { name: 'Ver El Porvenir en el mapa' }),
    );

    expect(await screen.findByText('Enfocada: s1')).toBeInTheDocument();
    expect(screen.getByText('Mapa libre')).toBeInTheDocument();
    expect(farmRequests.every((request) => !request.has('municipality'))).toBe(
      true,
    );
  });
});

describe('FarmListScreen and the producer of each farm', () => {
  const associationPermissions = [
    PERMISSIONS.FARMS_VIEW,
    PERMISSIONS.PRODUCERS_VIEW,
  ] as string[];

  it('names the producer on each card for an account without a producer of its own', async () => {
    server.use(farmsHandler([buildFarm({ name: 'El Porvenir' })]));
    renderScreen({ permissions: associationPermissions, producerId: null });

    const [card] = await farmCards();
    expect(
      within(card).getByRole('link', { name: 'Ana Prueba · PROD-000007' }),
    ).toHaveAttribute('href', '/productores/p1');
  });

  it('does not say it to a producer, who only sees its own farms', async () => {
    server.use(farmsHandler([buildFarm({ name: 'El Porvenir' })]));
    renderScreen();

    const [card] = await farmCards();
    expect(within(card).queryByText(/Productor:/)).not.toBeInTheDocument();
  });
});

describe('FarmListScreen and registering plots', () => {
  const withPlots = [
    PERMISSIONS.FARMS_VIEW,
    PERMISSIONS.PLOTS_VIEW,
    PERMISSIONS.PLOTS_ADD,
  ] as string[];

  it('offers a shortcut to register a plot to an account without a producer of its own', async () => {
    server.use(farmsHandler([buildFarm({ name: 'El Porvenir' })]));
    renderScreen({ permissions: withPlots, producerId: null });

    expect(
      await screen.findByRole('link', { name: 'Registrar parcela' }),
    ).toHaveAttribute('href', '/fincas/parcelas/nueva');
  });

  it('does not offer it to a producer, who reaches it from its own farm', async () => {
    server.use(farmsHandler([buildFarm({ name: 'El Porvenir' })]));
    renderScreen({ permissions: withPlots });

    await farmCards();
    expect(
      screen.queryByRole('link', { name: 'Registrar parcela' }),
    ).not.toBeInTheDocument();
  });

  it('does not offer it without the permission to register plots', async () => {
    server.use(farmsHandler([buildFarm({ name: 'El Porvenir' })]));
    renderScreen({ permissions: [PERMISSIONS.FARMS_VIEW], producerId: null });

    await farmCards();
    expect(
      screen.queryByRole('link', { name: 'Registrar parcela' }),
    ).not.toBeInTheDocument();
  });
});
