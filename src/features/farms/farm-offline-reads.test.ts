import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api/errors';
import { getOfflineDb } from '@/lib/offline/db';
import { buildFarm, buildPage } from '@/test/factories';

import {
  farmDirectoryKey,
  farmListCacheKey,
  readFarmList,
} from './farm-list-cache';
import { readFarmMapCounts, readFarmMapPoints } from './farm-map-cache';

const randomUserId = () => `test-${Math.random().toString(36).slice(2)}`;
const offline = () => Promise.reject(new TypeError('Failed to fetch'));

const many = Array.from({ length: 25 }, (_, index) =>
  buildFarm({ id: `f${index}`, name: `Finca ${index}` }),
);
const far = buildFarm({
  id: 'far',
  name: 'El Mirador',
  municipality: { id: '54810', name: 'Tibú' },
});

const save = (userId: string, key: string, value: unknown, fetchedAt = 1000) =>
  getOfflineDb(userId).cache.put({ key, value, fetchedAt });

// La primera página trae 20 de 26; el directorio las trae todas.
async function withDirectory() {
  const userId = randomUserId();
  const all = [...many, far];
  await save(userId, farmListCacheKey({}), {
    ...buildPage(all.slice(0, 20)),
    count: all.length,
  });
  await save(userId, farmDirectoryKey(), buildPage(all), 2000);
  return userId;
}

describe('farm list without connection', () => {
  it('searches every farm on the device, not only the first page', async () => {
    const userId = await withDirectory();

    const read = await readFarmList(userId, { search: 'mirador' }, offline);

    expect(read.data.results.map((farm) => farm.id)).toEqual(['far']);
    expect(read.savedAt).toBe(2000);
  });

  it('pages what it finds like the server does', async () => {
    const userId = await withDirectory();

    const read = await readFarmList(
      userId,
      { search: 'finca', page: 2 },
      offline,
    );

    expect(read.data.count).toBe(25);
    expect(read.data.results).toHaveLength(5);
  });

  it('prefers a newer first page that already holds them all', async () => {
    const userId = await withDirectory();
    await save(userId, farmListCacheKey({}), buildPage([far]), 3000);

    const read = await readFarmList(userId, { search: 'finca' }, offline);

    expect(read.data.results).toEqual([]);
  });

  it('does not answer for an API error', async () => {
    const userId = await withDirectory();
    const forbidden = () =>
      Promise.reject(
        new ApiError(403, { detail: 'No', code: 'forbidden', fields: {} }),
      );

    await expect(
      readFarmList(userId, { search: 'finca' }, forbidden),
    ).rejects.toBeInstanceOf(ApiError);
  });
});

describe('farm map without connection', () => {
  it('counts by municipality the farms that match a filter never asked for', async () => {
    const userId = await withDirectory();

    const read = await readFarmMapCounts(
      userId,
      { search: 'mirador' },
      offline,
    );

    expect(read).toEqual({
      data: [{ municipality_id: '54810', farm_count: 1 }],
      savedAt: 2000,
    });
  });

  it('draws the points of a municipality with the farms on the device', async () => {
    const userId = await withDirectory();

    const read = await readFarmMapPoints(userId, '54810', {}, offline);

    expect(read.data).toEqual([
      {
        id: 'far',
        name: 'El Mirador',
        is_active: true,
        location: far.location,
        producer: far.producer,
      },
    ]);
  });

  // Contar sobre una parte daría cifras falsas.
  it('keeps the error when the device does not hold them all', async () => {
    const userId = randomUserId();
    await save(userId, farmListCacheKey({}), {
      ...buildPage(many.slice(0, 20)),
      count: 25,
    });
    const fetcher = vi.fn(offline);

    await expect(
      readFarmMapCounts(userId, { search: 'finca' }, fetcher),
    ).rejects.toBeInstanceOf(TypeError);
  });
});
