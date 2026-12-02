import Link from 'next/link';

import { Button, buttonVariants } from '@/components/ui/button';

export function ProducerFormActions({
  cancelPath,
  isSaving,
  submitLabel,
}: {
  cancelPath: string;
  isSaving: boolean;
  submitLabel: string;
}) {
  return (
    <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
      <Link
        className={buttonVariants({
          variant: 'outline',
          size: 'office',
          className: 'border-input bg-card px-4',
        })}
        href={cancelPath}
      >
        Cancelar
      </Link>
      <Button className="h-11 px-6" disabled={isSaving} type="submit">
        {isSaving ? 'Guardando…' : submitLabel}
      </Button>
    </div>
  );
}
