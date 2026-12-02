'use client';

import {
  useController,
  type Control,
  type FieldPath,
  type FieldValues,
} from 'react-hook-form';

import { ConsentField } from '@/components/consent-field';
import { DATA_AUTHORIZATION_LABEL } from '@/lib/data-authorization';

// La casilla de autorización del titular en un formulario de alta.
export function DataAuthorizationField<
  Values extends FieldValues,
  Output = Values,
>({
  control,
  name,
  disabled,
}: {
  control: Control<Values, unknown, Output>;
  name: FieldPath<Values>;
  disabled?: boolean;
}) {
  const { field, fieldState } = useController({ control, name });
  return (
    <ConsentField
      label={DATA_AUTHORIZATION_LABEL}
      checked={field.value === true}
      onCheckedChange={field.onChange}
      error={fieldState.error?.message}
      disabled={disabled}
    />
  );
}
