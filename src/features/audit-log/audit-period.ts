import {
  formatShortDate,
  monthBounds,
  shiftDays,
  todayInBogota,
} from '@/lib/format/dates';

// Los atajos de periodo de la bitácora: lo reciente, que es lo que se suele revisar. Todos terminan
// hoy; otro periodo se escribe en las fechas.
const STARTS = {
  today: (today: string) => today,
  week: (today: string) => shiftDays(today, -6),
  month: (today: string) => monthBounds(today.slice(0, 7)).from,
};

export type AuditPeriod = keyof typeof STARTS;

export const AUDIT_PERIOD_OPTIONS: readonly {
  value: AuditPeriod;
  label: string;
}[] = [
  { value: 'today', label: 'Hoy' },
  { value: 'week', label: 'Últimos 7 días' },
  { value: 'month', label: 'Este mes' },
];

export const auditPeriodBounds = (
  period: AuditPeriod,
  today: string = todayInBogota(),
) => ({ from: STARTS[period](today), to: today });

// El atajo que coincide con las fechas puestas, para marcarlo; con otras, ninguno.
export function matchingAuditPeriod(
  from: string | null,
  to: string | null,
  today: string = todayInBogota(),
): AuditPeriod | null {
  const match = AUDIT_PERIOD_OPTIONS.find(({ value }) => {
    const bounds = auditPeriodBounds(value, today);
    return bounds.from === from && bounds.to === to;
  });
  return match?.value ?? null;
}

// Lo que dice el botón del periodo: el atajo, o las fechas puestas. El año solo se escribe cuando no
// es el actual, para que quepa.
export function auditPeriodLabel(
  from: string | null,
  to: string | null,
  today: string = todayInBogota(),
) {
  const preset = matchingAuditPeriod(from, to, today);
  const option = AUDIT_PERIOD_OPTIONS.find(({ value }) => value === preset);
  if (option) return option.label;
  const day = (date: string) => {
    const year = date.slice(0, 4);
    const short = formatShortDate(date);
    return year === today.slice(0, 4) ? short : `${short} ${year}`;
  };
  if (from && to) {
    return from === to ? day(from) : `${day(from)} – ${day(to)}`;
  }
  if (from) return `Desde ${day(from)}`;
  return to ? `Hasta ${day(to)}` : 'Cualquier fecha';
}
