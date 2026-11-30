import { describe, expect, it } from 'vitest';

import { buildAuditOptions } from '@/test/factories';

import {
  actionSelectGroups,
  actionValue,
  parseActionValue,
} from './audit-action-choice';

describe('actionSelectGroups', () => {
  it('offers the kinds of action of any record without a type chosen', () => {
    expect(actionSelectGroups(buildAuditOptions(), null)).toEqual([
      {
        label: 'En general',
        options: [
          { value: 'group:added', label: 'Registros nuevos' },
          { value: 'group:changed', label: 'Cambios' },
          { value: 'group:removed', label: 'Eliminaciones y anulaciones' },
        ],
      },
    ]);
  });

  it('adds the exact actions of the chosen type', () => {
    const groups = actionSelectGroups(buildAuditOptions(), 'harvest');

    expect(groups[1]).toEqual({
      label: 'Acciones de Cosecha',
      options: [
        { value: 'action:created', label: 'Cosecha registrada' },
        { value: 'action:updated', label: 'Cosecha corregida' },
        { value: 'action:deleted', label: 'Cosecha eliminada' },
      ],
    });
  });

  it('does not open an empty group for a type without actions', () => {
    expect(actionSelectGroups(buildAuditOptions(), 'farm')).toHaveLength(1);
  });

  it('offers nothing before the options arrive', () => {
    expect(actionSelectGroups(undefined, 'harvest')).toEqual([]);
  });
});

describe('actionValue and parseActionValue', () => {
  it('tell a kind of action from an exact one', () => {
    expect(actionValue({ actionGroup: 'removed', action: null })).toBe(
      'group:removed',
    );
    expect(actionValue({ actionGroup: null, action: 'voided' })).toBe(
      'action:voided',
    );
    expect(parseActionValue('group:removed')).toEqual({
      actionGroup: 'removed',
      action: null,
    });
    expect(parseActionValue('action:voided')).toEqual({
      actionGroup: null,
      action: 'voided',
    });
  });

  it('take no choice, or one they do not know, as every action', () => {
    const none = { actionGroup: null, action: null };

    expect(actionValue(none)).toBe('');
    expect(parseActionValue('')).toEqual(none);
    expect(parseActionValue('group:todo')).toEqual(none);
  });
});
