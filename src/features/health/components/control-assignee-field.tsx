'use client';

import { useEffect } from 'react';
import { Controller, get, useFormContext } from 'react-hook-form';

import { CAPTURE_FIELD_CLASS } from '@/components/capture-field-class';
import { SearchSelect } from '@/components/search-select';

import { useControlChoices } from '../control-choices';

// Quién hace (o hizo) el control: alguien que trabaja en la finca de la parcela. `name` es la ruta
// del campo en el formulario que lo usa.
export function ControlAssigneeField({
  name,
  disabled,
}: {
  name: string;
  disabled: boolean;
}) {
  const { control, formState, getValues, setValue } = useFormContext();
  const { assignees } = useControlChoices();
  // Con una sola persona a quien asignarlo y nadie elegido, se propone: no hay nada que decidir.
  const onlyAssignee = assignees.length === 1 ? assignees[0].id : undefined;
  useEffect(() => {
    if (onlyAssignee && !getValues(name)) setValue(name, onlyAssignee);
  }, [onlyAssignee, name, getValues, setValue]);
  const error = (
    get(formState.errors, name) as { message?: string } | undefined
  )?.message;
  return (
    <Controller
      control={control}
      name={name}
      render={({ field }) => (
        <SearchSelect
          disabled={disabled}
          error={error}
          inputClassName={CAPTURE_FIELD_CLASS}
          label="Responsable"
          onBlur={field.onBlur}
          onChange={(option) => field.onChange(option?.id ?? '')}
          options={assignees}
          placeholder="Elige quién lo hace"
          value={assignees.find(({ id }) => id === field.value) ?? null}
        />
      )}
    />
  );
}
