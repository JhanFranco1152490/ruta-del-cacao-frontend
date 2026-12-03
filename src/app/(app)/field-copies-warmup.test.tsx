import { act, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useHasConnection } from '@/hooks/use-has-connection';
import { queryKeys } from '@/lib/api/query-keys';
import { getOfflineDb } from '@/lib/offline/db';
import { PERMISSIONS } from '@/lib/permissions';
import { buildSession } from '@/test/factories';
import { dryingsHandler } from '@/test/handlers';
import { createTestQueryClient, renderWithProviders } from '@/test/render';
import { server } from '@/test/server';

import { FieldCopiesWarmup } from './field-copies-warmup';

vi.mock('@/hooks/use-has-connection', () => ({ useHasConnection: vi.fn() }));

let userId: string;
let requests: URLSearchParams[];

beforeEach(() => {
  userId = `warmup-${crypto.randomUUID()}`;
  requests = [];
  server.use(dryingsHandler([], requests));
});

const session = (policy_accepted = true) =>
  buildSession({
    id: userId,
    permissions: [PERMISSIONS.DRYING_LOG],
    policy_accepted,
  });

function renderWarmup(accepted?: boolean) {
  const queryClient = createTestQueryClient();
  queryClient.setQueryData(queryKeys.session(), session(accepted));
  renderWithProviders(<FieldCopiesWarmup />, { queryClient });
  return queryClient;
}

describe('FieldCopiesWarmup', () => {
  it('saves the field copies as soon as the app opens with connection', async () => {
    vi.mocked(useHasConnection).mockReturnValue(true);

    renderWarmup();

    await waitFor(async () =>
      expect(await getOfflineDb(userId).cache.get('drying')).toBeDefined(),
    );
  });

  it('waits for a connection before asking for anything', async () => {
    vi.mocked(useHasConnection).mockReturnValue(false);

    renderWarmup();
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(requests).toHaveLength(0);
  });

  it('starts as soon as the data policy is accepted', async () => {
    vi.mocked(useHasConnection).mockReturnValue(true);
    const queryClient = renderWarmup(false);
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(requests).toHaveLength(0);

    act(() => {
      queryClient.setQueryData(queryKeys.session(), session(true));
    });

    await waitFor(() => expect(requests).toHaveLength(1));
  });
});
