'use client';

import { chosenOption } from '@/components/chosen-option';
import { DateRangeFilter } from '@/components/date-range-filter';
import { FilterRow } from '@/components/filter-row';
import { ProducerFilter } from '@/components/producer-filter';
import {
  SearchSelect,
  type SearchSelectOption,
} from '@/components/search-select';
import { SelectField } from '@/components/select-field';
import { Button } from '@/components/ui/button';
import { useProducerSummary } from '@/lib/api/producer-options';

import type { HistoryFilters } from '../history-filters';

// Los filtros del historial en una fila, como los de Insumos y Actividades: finca, parcela, plaga o
// enfermedad y periodo. En celular quedan la finca y «Filtros». La cuenta técnica elige además el
// productor.
export function HistoryFiltersBar({
  filters,
  farmOptions,
  plotOptions,
  pestOptions,
  farmName,
  plotCode,
  periodError,
  hasFilters,
  onFarm,
  onPlot,
  onPest,
  onFrom,
  onTo,
  onClear,
  onProducer,
  placesOnly = false,
}: {
  filters: HistoryFilters;
  farmOptions: readonly SearchSelectOption[];
  plotOptions: readonly SearchSelectOption[];
  pestOptions: readonly { value: string; label: string }[];
  farmName: (id: string) => string;
  plotCode: (id: string) => string;
  periodError?: string;
  hasFilters: boolean;
  onFarm: (farm: string | null) => void;
  onPlot: (plot: string | null) => void;
  onPest: (pest: string | null) => void;
  onFrom: (date: string) => void;
  onTo: (date: string) => void;
  onClear: () => void;
  // Solo para la cuenta técnica, que ve el historial de todos los productores.
  onProducer?: (producer: string | null) => void;
  // En la pestaña Pendiente solo importa dónde (finca y parcela): sin plaga ni periodo.
  placesOnly?: boolean;
}) {
  const selectedProducer = useProducerSummary(filters.producer ?? undefined);
  const activeCount = (
    placesOnly
      ? [filters.producer, filters.plot]
      : [filters.producer, filters.plot, filters.pest, filters.from, filters.to]
  ).filter(Boolean).length;

  return (
    <div className="space-y-2">
      <FilterRow
        activeCount={activeCount}
        search={
          <SearchSelect
            allLabel="Todas las fincas"
            className="min-w-40 flex-1 basis-44"
            compact
            label="Finca"
            onChange={(option) => onFarm(option?.id ?? null)}
            options={farmOptions}
            value={chosenOption(
              filters.farm,
              farmOptions,
              filters.farm ? farmName(filters.farm) : '',
            )}
          />
        }
      >
        {onProducer && (
          <ProducerFilter
            className="w-full sm:w-64"
            compact
            onClear={() => onProducer(null)}
            onSelect={onProducer}
            placeholder="Buscar productor"
            producer={filters.producer ?? undefined}
            selected={selectedProducer}
          />
        )}
        <SearchSelect
          allLabel="Todas las parcelas"
          className="min-w-40 flex-1 basis-44"
          compact
          label="Parcela"
          onChange={(option) => onPlot(option?.id ?? null)}
          options={plotOptions}
          value={chosenOption(
            filters.plot,
            plotOptions,
            filters.plot ? plotCode(filters.plot) : '',
          )}
        />
        {!placesOnly && (
          <SelectField
            className="h-10 text-sm"
            hideLabel
            label="Plaga o enfermedad"
            onChange={(event) => onPest(event.target.value || null)}
            value={filters.pest ?? ''}
            wrapperClassName="w-full sm:w-48"
          >
            <option value="">Todas las plagas</option>
            {pestOptions.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </SelectField>
        )}
        {!placesOnly && (
          <DateRangeFilter
            error={periodError}
            from={filters.from}
            onFrom={onFrom}
            onTo={onTo}
            to={filters.to}
          />
        )}
      </FilterRow>
      {(placesOnly ? !!(filters.farm || filters.plot) : hasFilters) && (
        <Button
          className="h-9"
          onClick={onClear}
          size="office"
          type="button"
          variant="ghost"
        >
          Limpiar filtros
        </Button>
      )}
    </div>
  );
}
