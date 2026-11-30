'use client';

import { chosenOption } from '@/components/chosen-option';
import { FilterRow } from '@/components/filter-row';
import { SearchSelect } from '@/components/search-select';
import { SelectField } from '@/components/select-field';
import { Button } from '@/components/ui/button';

import { actionValue, parseActionValue } from '../audit-action-choice';
import { isAuditRecordType } from '../audit-record-types';
import type { AuditLogScreenState } from '../use-audit-log-screen';
import { AuditPeriodFilter } from './audit-period-filter';

// El usuario (a la vista también en celular), el tipo de registro, la acción y el periodo, en el
// orden de las demás listas, con «Limpiar filtros» al final. Los anchos están medidos para que todo
// quepa en una fila desde 1280 px.
export function AuditFiltersBar({ screen }: { screen: AuditLogScreenState }) {
  const { filters } = screen;
  const { values } = filters;
  const activeCount = [
    values.recordType,
    values.actionGroup || values.action,
    values.from || values.to,
  ].filter(Boolean).length;

  return (
    <FilterRow
      activeCount={activeCount}
      compact
      search={
        <SearchSelect
          allLabel="Todos los usuarios"
          className="w-full sm:w-42"
          compact
          label="Usuario"
          onChange={(option) => void filters.setActor(option?.id ?? null)}
          options={screen.actorOptions}
          placeholder="Buscar usuario"
          value={chosenOption(
            values.actor,
            screen.actorOptions,
            'Usuario elegido',
          )}
        />
      }
      trailing={
        filters.hasFilters && (
          <Button
            className="h-10 sm:px-2"
            onClick={() => void filters.clear()}
            size="office"
            type="button"
            variant="ghost"
          >
            Limpiar filtros
          </Button>
        )
      }
    >
      <SelectField
        className="h-10 text-sm"
        hideLabel
        label="Tipo de registro"
        onChange={(event) => {
          const value = event.target.value;
          void filters.setRecordType(isAuditRecordType(value) ? value : null);
        }}
        value={values.recordType ?? ''}
        wrapperClassName="w-full sm:w-44"
      >
        <option value="">Todos los registros</option>
        {screen.recordTypes.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </SelectField>
      <SelectField
        className="h-10 text-sm"
        hideLabel
        label="Acción"
        onChange={(event) =>
          void filters.setActionChoice(parseActionValue(event.target.value))
        }
        value={actionValue(values)}
        // Más ancha que las otras: «Eliminaciones y anulaciones» no cabe en menos.
        wrapperClassName="w-full sm:w-60"
      >
        <option value="">Todas las acciones</option>
        {screen.actionGroups.map((group) => (
          <optgroup key={group.label} label={group.label}>
            {group.options.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </optgroup>
        ))}
      </SelectField>
      <AuditPeriodFilter
        error={screen.periodError}
        from={values.from}
        onFrom={(date) => void filters.setFrom(date)}
        onPeriod={(period) => void filters.setPeriod(period)}
        onTo={(date) => void filters.setTo(date)}
        to={values.to}
      />
    </FilterRow>
  );
}
