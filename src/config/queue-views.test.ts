import { describe, expect, it } from 'vitest';

import { QUEUE_VIEWS } from './queue-views';
import { SYNC_ADAPTERS } from './sync-adapters';

describe('QUEUE_VIEWS', () => {
  // Sin vista, la bandeja solo dice "Registro" y no ofrece corregirlo ni descartarlo.
  it('has a view for every resource that can wait on the device', () => {
    const viewed = QUEUE_VIEWS.map(({ resource }) => resource);

    expect(
      SYNC_ADAPTERS.map(({ resource }) => resource).filter(
        (resource) => !viewed.includes(resource),
      ),
    ).toEqual([]);
  });
});
