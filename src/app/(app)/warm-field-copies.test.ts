import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { todayInBogota } from '@/lib/format/dates';
import { getOfflineDb } from '@/lib/offline/db';
import { PERMISSIONS } from '@/lib/permissions';
import {
  buildAgriculturalActivity,
  buildPlot,
  buildSessionUser,
} from '@/test/factories';
import {
  activityAssigneesHandler,
  agriculturalActivitiesHandler,
  agriculturalInputsHandler,
  apiUrl,
  characterizationsHandler,
  dryingsHandler,
  fermentationsHandler,
  harvestCollectorsHandler,
  harvestsHandler,
  inputStocksHandler,
  pendingActivitiesHandler,
  pestsDiseasesHandler,
  plotsHandler,
} from '@/test/handlers';
import { createTestQueryClient } from '@/test/render';
import { server } from '@/test/server';

import { warmFieldCopies } from './warm-field-copies';

const month = todayInBogota().slice(0, 7);
const FIELD_PERMISSIONS = [
  PERMISSIONS.ACTIVITIES_VIEW,
  PERMISSIONS.ACTIVITIES_ADD,
  PERMISSIONS.ACTIVITIES_COMPLETE,
  PERMISSIONS.HARVESTS_VIEW,
  PERMISSIONS.HARVESTS_ADD,
  PERMISSIONS.PLOTS_VIEW,
  PERMISSIONS.INPUTS_VIEW,
  PERMISSIONS.FERMENTATION_LOG_TURNS,
  PERMISSIONS.DRYING_LOG,
];

let requested: string[] = [];
const record = ({ request }: { request: Request }) => {
  requested.push(new URL(request.url).pathname);
};

beforeEach(() => {
  requested = [];
  server.events.on('request:start', record);
  server.use(
    agriculturalActivitiesHandler(),
    pendingActivitiesHandler([buildAgriculturalActivity()]),
    activityAssigneesHandler(),
    pestsDiseasesHandler(),
    agriculturalInputsHandler(),
    inputStocksHandler(),
    harvestsHandler(),
    harvestCollectorsHandler(),
    plotsHandler([buildPlot()]),
    characterizationsHandler([]),
    fermentationsHandler(),
    dryingsHandler(),
    http.get(apiUrl('/api/phytosanitary-detections/without-control'), () =>
      HttpResponse.json({ results: [] }),
    ),
  );
});

afterEach(() => {
  server.events.removeListener('request:start', record);
});

const worker = (overrides: Parameters<typeof buildSessionUser>[0] = {}) =>
  buildSessionUser({
    id: `warm-${crypto.randomUUID()}`,
    permissions: FIELD_PERMISSIONS,
    all_farms: false,
    ...overrides,
  });

const savedKeys = async (userId: string) =>
  (await getOfflineDb(userId).cache.toCollection().primaryKeys()) as string[];

describe('warmFieldCopies', () => {
  it('saves what the field forms read without connection', async () => {
    const user = worker();

    await warmFieldCopies(createTestQueryClient(), user);

    expect(await savedKeys(user.id)).toEqual(
      expect.arrayContaining([
        `agricultural-activities:${month}`,
        'agricultural-activities:pending',
        'agricultural-inputs:farm:f1',
        'input-stocks:farm:f1',
        `harvests:${month}`,
        'harvest-collectors',
        'plot-options::',
        'plot-characterizations:plots:pl1',
        'fermentation',
        'drying',
      ]),
    );
    expect(requested).toEqual(
      expect.arrayContaining([
        '/api/pests-diseases',
        '/api/agricultural-activities/assignees',
        '/api/phytosanitary-detections/without-control',
      ]),
    );
  });

  it('saves the whole input catalog for the producer', async () => {
    const user = worker({ all_farms: true });

    await warmFieldCopies(createTestQueryClient(), user);

    const keys = await savedKeys(user.id);
    expect(keys).toContain('agricultural-inputs');
    expect(keys).toContain('input-stocks:farm:f1');
  });

  // Pedir lo que no puede leer respondería 403 y volvería a comprobar la sesión.
  it('asks only for what the account can record', async () => {
    const user = worker({ permissions: [PERMISSIONS.DRYING_LOG] });

    await warmFieldCopies(createTestQueryClient(), user);

    expect(requested).toEqual(['/api/drying']);
  });

  it.each([
    [
      'an account that records nothing in the field',
      {
        permissions: [PERMISSIONS.FARMS_VIEW, PERMISSIONS.ACTIVITIES_VIEW],
      },
    ],
    [
      'the technical account, which picks a producer first',
      {
        is_superuser: true,
      },
    ],
    [
      'an account that has not accepted the data policy yet',
      { policy_accepted: false },
    ],
  ])('asks for nothing for %s', async (_, overrides) => {
    await warmFieldCopies(createTestQueryClient(), worker(overrides));

    expect(requested).toEqual([]);
  });

  it('keeps saving the rest when one read fails', async () => {
    server.use(
      http.get(apiUrl('/api/fermentation'), () => HttpResponse.error()),
    );
    const user = worker();

    await warmFieldCopies(createTestQueryClient(), user);

    expect(await savedKeys(user.id)).toContain('drying');
  });

  it('does not ask again for what it has just saved', async () => {
    const user = worker({ permissions: [PERMISSIONS.DRYING_LOG] });
    const queryClient = createTestQueryClient();

    await warmFieldCopies(queryClient, user);
    await warmFieldCopies(queryClient, user);

    expect(requested).toEqual(['/api/drying']);
  });
});
