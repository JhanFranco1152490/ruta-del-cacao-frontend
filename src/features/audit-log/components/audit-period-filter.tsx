'use client';

import { Popover } from '@base-ui/react/popover';
import { CalendarDays, ChevronDown } from 'lucide-react';
import { useState } from 'react';

import { DateRangeFilter } from '@/components/date-range-filter';
import { SegmentedControl } from '@/components/segmented-control';
import { FOCUS_OUTLINE_CLASS } from '@/components/ui/focus-outline';

import {
  AUDIT_PERIOD_OPTIONS,
  auditPeriodBounds,
  auditPeriodLabel,
  matchingAuditPeriod,
} from '../audit-period';

// El periodo como un solo filtro: el botón dice lo elegido y abre los atajos y las dos fechas. Así
// cabe en la misma fila que los demás. Un atajo ya es un periodo completo y lo cierra; escribiendo
// las fechas sigue abierto.
export function AuditPeriodFilter({
  from,
  to,
  error,
  onPeriod,
  onFrom,
  onTo,
}: {
  from: string | null;
  to: string | null;
  error: string | null;
  onPeriod: (period: { from: string; to: string }) => void;
  onFrom: (date: string) => void;
  onTo: (date: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const label = auditPeriodLabel(from, to);

  return (
    <Popover.Root onOpenChange={setOpen} open={open}>
      <Popover.Trigger
        aria-invalid={error ? true : undefined}
        aria-label={`Periodo: ${label}`}
        className={`flex h-10 w-full items-center gap-1.5 rounded-md border border-input bg-card px-2.5 text-sm text-foreground aria-invalid:border-err sm:w-42 ${FOCUS_OUTLINE_CLASS}`}
        title={label}
      >
        <CalendarDays
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
        <span className="truncate">{label}</span>
        <ChevronDown
          aria-hidden="true"
          className="ml-auto size-4 shrink-0 text-muted-foreground"
        />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner align="end" className="z-50" sideOffset={6}>
          <Popover.Popup
            aria-label="Periodo"
            className="w-[min(24rem,calc(100vw-2rem))] space-y-3 rounded-lg bg-popover p-4 text-popover-foreground shadow-md ring-1 ring-foreground/10"
          >
            <SegmentedControl
              compact
              fullWidth
              label="Atajos de periodo"
              onChange={(period) => {
                onPeriod(auditPeriodBounds(period));
                setOpen(false);
              }}
              options={AUDIT_PERIOD_OPTIONS}
              value={matchingAuditPeriod(from, to)}
            />
            <DateRangeFilter
              error={error}
              from={from}
              onFrom={onFrom}
              onTo={onTo}
              to={to}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
