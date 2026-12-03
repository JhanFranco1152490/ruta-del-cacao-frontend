import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { getOfflineDb } from '@/lib/offline/db';
import { renderWithProviders } from '@/test/render';

import {
  characterizationQueueId,
  enqueueCharacterization,
  getQueuedCharacterization,
  resubmitCharacterization,
} from './characterization-queue';
import { characterizationQueueView } from './queue-view';
import { CHARACTERIZATION_PLOT_DELETED_CODE } from './sync-adapter';

const fields = {
  plantings: [],
  management_system: null,
  shade_type: null,
};
const context = { plotLabel: 'P05 · Lote del río', farmId: 'f1' };

let userId: string;

beforeEach(() => {
  userId = `characterization-view-${crypto.randomUUID()}`;
});

const queuedItem = async () =>
  (await getOfflineDb(userId).queue.get(characterizationQueueId('pl1')))!;

const renderActions = (item: Awaited<ReturnType<typeof queuedItem>>) => {
  const { Actions } = characterizationQueueView;
  renderWithProviders(<Actions item={item} onNavigate={vi.fn()} />);
};

describe('characterizationQueueView', () => {
  it('names the plot of the sheet, also after correcting it', async () => {
    await enqueueCharacterization(
      userId,
      'pl1',
      fields,
      null,
      undefined,
      context,
    );
    const queued = (await getQueuedCharacterization(userId, 'pl1'))!;
    await resubmitCharacterization(userId, queued, fields, 2);

    expect(characterizationQueueView.title(await queuedItem())).toBe(
      'P05 · Lote del río',
    );
  });

  it('offers to correct it and, since it failed, to discard it', async () => {
    await enqueueCharacterization(
      userId,
      'pl1',
      fields,
      null,
      undefined,
      context,
    );
    renderActions({ ...(await queuedItem()), status: 'error' });

    expect(
      screen.getByRole('link', { name: 'Corregir P05 · Lote del río' }),
    ).toHaveAttribute(
      'href',
      expect.stringMatching(
        /^\/fincas\/parcelas\/caracterizacion\?id=pl1&finca=f1/,
      ),
    );
    expect(
      screen.getByRole('button', { name: 'Descartar caracterización' }),
    ).toBeInTheDocument();
  });

  it('only discards a sheet whose plot is gone', async () => {
    await enqueueCharacterization(
      userId,
      'pl1',
      fields,
      null,
      undefined,
      context,
    );
    renderActions({
      ...(await queuedItem()),
      status: 'error',
      errorCode: CHARACTERIZATION_PLOT_DELETED_CODE,
    });

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Descartar caracterización' }),
    ).toBeInTheDocument();
  });

  // Lo que dejó en la cola una versión anterior de la app no dice de qué parcela es.
  it('still lets an older record without that data be discarded', async () => {
    await enqueueCharacterization(userId, 'pl1', fields, null);
    const item = await queuedItem();

    expect(characterizationQueueView.title(item)).toBe('de una parcela');
    renderActions({ ...item, status: 'error' });
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Descartar caracterización' }),
    ).toBeInTheDocument();
  });
});
