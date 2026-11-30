import { describe, expect, it } from 'vitest';

import { buildAuditEntry, buildAuditOptions } from '@/test/factories';

import { recordHistory, recordName } from './audit-record-name';

const labelled = (label: string) =>
  buildAuditEntry({ record: { id: 'r-1', label, deleted: false } });

describe('recordName', () => {
  it('names the record as its latest change does', () => {
    expect(recordName([labelled('F02 · El Mirador'), labelled('Otro')])).toBe(
      'F02 · El Mirador',
    );
  });

  it('names the whole process of a lot, not one of its turns or logs', () => {
    expect(recordName([labelled('Lote 000001-F01 · volteo')])).toBe(
      'Lote 000001-F01',
    );
    expect(recordName([labelled('Lote 000001-F01 · bitácora')])).toBe(
      'Lote 000001-F01',
    );
  });

  it('has no name without changes to read it from', () => {
    expect(recordName([])).toBeNull();
  });
});

describe('recordHistory', () => {
  const entries = [buildAuditEntry()];

  it('is nothing while the whole log is shown', () => {
    expect(
      recordHistory(null, 'harvest', buildAuditOptions(), entries),
    ).toBeNull();
  });

  it('names the type and the record', () => {
    expect(
      recordHistory('h-1', 'harvest', buildAuditOptions(), entries),
    ).toEqual({
      title: 'Historial de un registro de Cosecha',
      name: 'Cosecha del 14/11/2026 · P01',
    });
  });

  it('does not take the name of another record still on screen', () => {
    expect(recordHistory('h-2', 'harvest', undefined, entries)).toEqual({
      title: 'Historial de un registro',
      name: null,
    });
  });
});
