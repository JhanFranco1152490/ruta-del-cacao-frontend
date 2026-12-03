import { afterEach, describe, expect, it, vi } from 'vitest';

import { getOfflineDb } from './db';
import { recordLogin } from './session-clock';
import { clearAdapters, registerAdapter } from './sync-queue';
import { QUEUE_RETRY_MS, watchOfflineSync } from './watch-sync';

function randomUserId() {
  return `test-${Math.random().toString(36).slice(2)}`;
}

afterEach(() => clearAdapters());

describe('watchOfflineSync', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  // Un envío que falla con la red aparentemente puesta no dispara `online`: sin repetir, el
  // registro esperaría hasta recargar la aplicación.
  async function setUp() {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    const userId = randomUserId();
    await recordLogin(userId);
    const send = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    registerAdapter({ resource: 'farms', send, parseConflict: () => null });
    await getOfflineDb(userId).queue.add({
      id: 'a1',
      resource: 'farms',
      operation: 'create',
      payload: {},
      status: 'pending',
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });
    const stop = watchOfflineSync(userId);
    await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(1));
    const settled = () =>
      vi.waitFor(async () =>
        expect(await getOfflineDb(userId).queue.get('a1')).toMatchObject({
          status: 'pending',
        }),
      );
    await settled();
    return { send, stop, settled };
  }

  it('tries again later what could not be sent', async () => {
    const { send, stop } = await setUp();

    vi.advanceTimersByTime(QUEUE_RETRY_MS);

    await vi.waitFor(() => expect(send).toHaveBeenCalledTimes(2));
    stop();
  });

  it('does not try while the browser says there is no network', async () => {
    const { send, stop } = await setUp();
    vi.spyOn(navigator, 'onLine', 'get').mockReturnValue(false);

    vi.advanceTimersByTime(QUEUE_RETRY_MS);
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(send).toHaveBeenCalledTimes(1);
    stop();
  });

  it('stops trying once the session closes', async () => {
    const { send, stop } = await setUp();

    stop();
    vi.advanceTimersByTime(QUEUE_RETRY_MS);
    window.dispatchEvent(new Event('online'));
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(send).toHaveBeenCalledTimes(1);
  });
});
