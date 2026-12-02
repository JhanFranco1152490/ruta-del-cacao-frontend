import { CheckboxField } from '@/components/checkbox-field';
import { PrivacyPolicyLink } from '@/components/privacy-policy-link';

// Una casilla que declara algo sobre la política de datos, con el enlace para leerla antes.
export function ConsentField({
  label,
  checked,
  onCheckedChange,
  error,
  disabled,
}: {
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  error?: string;
  disabled?: boolean;
}) {
  return (
    <div>
      <CheckboxField
        label={label}
        checked={checked}
        onCheckedChange={(next) => onCheckedChange(next)}
        error={error}
        disabled={disabled}
      />
      <PrivacyPolicyLink className="mt-1 inline-flex min-h-11 items-center text-sm">
        Leer la política de tratamiento de datos personales
      </PrivacyPolicyLink>
    </div>
  );
}
