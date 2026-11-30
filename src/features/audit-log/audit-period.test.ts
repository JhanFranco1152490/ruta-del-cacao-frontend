import { describe, expect, it } from 'vitest';

import {
  auditPeriodBounds,
  auditPeriodLabel,
  matchingAuditPeriod,
} from './audit-period';

const TODAY = '2026-11-29';

describe('auditPeriodBounds', () => {
  it('gives today as a single day', () => {
    expect(auditPeriodBounds('today', TODAY)).toEqual({
      from: TODAY,
      to: TODAY,
    });
  });

  it('counts today among the last seven days, also across months', () => {
    expect(auditPeriodBounds('week', TODAY)).toEqual({
      from: '2026-11-23',
      to: TODAY,
    });
    expect(auditPeriodBounds('week', '2026-12-02').from).toBe('2026-11-26');
  });

  it('starts this month on its first day', () => {
    expect(auditPeriodBounds('month', TODAY)).toEqual({
      from: '2026-11-01',
      to: TODAY,
    });
  });
});

describe('matchingAuditPeriod', () => {
  it('names the shortcut the dates are', () => {
    expect(matchingAuditPeriod('2026-11-23', TODAY, TODAY)).toBe('week');
    expect(matchingAuditPeriod('2026-11-01', TODAY, TODAY)).toBe('month');
  });

  it('names none for dates written by hand or missing', () => {
    expect(matchingAuditPeriod('2026-11-02', TODAY, TODAY)).toBeNull();
    expect(matchingAuditPeriod(null, TODAY, TODAY)).toBeNull();
  });
});

describe('auditPeriodLabel', () => {
  it('says any date without a period', () => {
    expect(auditPeriodLabel(null, null, TODAY)).toBe('Cualquier fecha');
  });

  it('names the shortcut the dates are', () => {
    expect(auditPeriodLabel('2026-11-23', TODAY, TODAY)).toBe('Últimos 7 días');
  });

  it('writes other dates short, without the current year', () => {
    expect(auditPeriodLabel('2026-10-02', '2026-11-15', TODAY)).toBe(
      '2 oct – 15 nov',
    );
    expect(auditPeriodLabel('2026-10-02', '2026-10-02', TODAY)).toBe('2 oct');
  });

  it('says the year of a date of another one', () => {
    expect(auditPeriodLabel('2025-12-30', '2026-01-05', TODAY)).toBe(
      '30 dic 2025 – 5 ene',
    );
  });

  it('says which end is open', () => {
    expect(auditPeriodLabel('2026-10-02', null, TODAY)).toBe('Desde 2 oct');
    expect(auditPeriodLabel(null, '2026-10-02', TODAY)).toBe('Hasta 2 oct');
  });
});
