import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import type { QueueItem } from '@/lib/offline/db';
import { renderWithProviders } from '@/test/render';

import { PLOT_RESOURCE, toFields } from './plot-queue';
import { plotQueueView } from './queue-view';
import { PLOT_DELETED_CODE } from './sync-adapter';

const failed: QueueItem = {
  id: 'pl1',
  resource: PLOT_RESOURCE,
  operation: 'create',
  parentId: 'f1',
  payload: {
    id: 'pl1',
    farm_id: 'f1',
    ...toFields({ name: 'Lote del río', area_hectares: '1.5', vertices: [] }),
  },
  status: 'error',
  errorMessage: 'La parcela se superpone con otra',
  createdAt: 1,
  updatedAt: 1,
};

const renderActions = (item: QueueItem) => {
  const { Actions } = plotQueueView;
  renderWithProviders(<Actions item={item} onNavigate={vi.fn()} />);
};

describe('plotQueueView', () => {
  it('names the plot, also one without a name', () => {
    expect(plotQueueView.title(failed)).toBe('Lote del río');
    expect(
      plotQueueView.title({
        ...failed,
        payload: toFields({ name: '', area_hectares: '1', vertices: [] }),
      }),
    ).toBe('Parcela nueva');
  });

  it('offers to correct it and, since it failed, to discard it', () => {
    renderActions(failed);

    expect(
      screen.getByRole('link', { name: 'Corregir Lote del río' }),
    ).toHaveAttribute(
      'href',
      expect.stringMatching(/^\/fincas\/parcelas\/editar\?id=pl1&finca=f1/),
    );
    expect(
      screen.getByRole('button', { name: 'Descartar' }),
    ).toBeInTheDocument();
  });

  it('only lets a pending plot be corrected', () => {
    renderActions({ ...failed, status: 'pending' });

    expect(
      screen.getByRole('link', { name: 'Corregir Lote del río' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('only lets a plot deleted on the server be discarded', () => {
    renderActions({ ...failed, errorCode: PLOT_DELETED_CODE });

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Descartar' }),
    ).toBeInTheDocument();
  });
});
