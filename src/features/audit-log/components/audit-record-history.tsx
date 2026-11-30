import { X } from 'lucide-react';

import { Button } from '@/components/ui/button';

import type { RecordHistory } from '../audit-record-name';

// Avisa que la lista es la de un solo registro y da el camino de vuelta a toda la bitácora.
export function AuditRecordHistory({
  history,
  onClose,
}: {
  history: RecordHistory;
  onClose: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-border bg-surface-alt px-4 py-3">
      <p className="min-w-0">
        {history.title}
        {history.name && (
          <>
            :{' '}
            <strong className="block wrap-anywhere sm:inline">
              {history.name}
            </strong>
          </>
        )}
      </p>
      <Button onClick={onClose} size="office" type="button" variant="outline">
        <X aria-hidden="true" className="size-4" /> Ver todos los cambios
      </Button>
    </div>
  );
}
