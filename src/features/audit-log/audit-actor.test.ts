import { describe, expect, it } from 'vitest';

import { buildAuditEntry } from '@/test/factories';

import { actorName } from './audit-actor';

describe('actorName', () => {
  it('names who did the change', () => {
    expect(actorName(buildAuditEntry())).toBe('Luis Ejemplo');
  });

  it('says the system did it when no account asked for it', () => {
    expect(actorName(buildAuditEntry({ actor: null, by_system: true }))).toBe(
      'Sistema',
    );
  });

  it('says the account was deleted when there is no user and it was not the system', () => {
    expect(actorName(buildAuditEntry({ actor: null }))).toBe(
      'Cuenta eliminada',
    );
  });
});
