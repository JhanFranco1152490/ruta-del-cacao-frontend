import { Pencil } from 'lucide-react';

import { EditorLink } from '@/components/editor-link';
import type { QueueView } from '@/components/sync-tray/queue-view';
import { buttonVariants } from '@/components/ui/button';
import type { QueueItem } from '@/lib/offline/db';
import { NEW_PLOT_LABEL } from '@/lib/format/place-label';

import { PlotDiscardDialog } from './components/plot-discard-dialog';
import { plotEditPath } from './plot-paths';
import {
  PLOT_RESOURCE,
  type PlotCreatePayload,
  toFormValues,
} from './plot-queue';
import { PLOT_DELETED_CODE } from './sync-adapter';

// Alta y edición guardan los mismos campos; el nombre es lo único que la identifica sin conexión.
const nameOf = (item: QueueItem) =>
  toFormValues(item.payload as PlotCreatePayload).name;

const titleOf = (item: QueueItem) => nameOf(item) || NEW_PLOT_LABEL;

function PlotQueueViewActions({
  item,
  onNavigate,
}: {
  item: QueueItem;
  onNavigate: () => void;
}) {
  const name = titleOf(item);
  return (
    <div className="flex flex-wrap gap-3">
      {item.errorCode !== PLOT_DELETED_CODE && (
        <EditorLink
          aria-label={`Corregir ${name}`}
          className={buttonVariants({ variant: 'outline', className: 'h-11' })}
          // El padre de toda parcela encolada es su finca.
          href={plotEditPath(item.id, item.parentId!)}
          onClick={onNavigate}
        >
          <Pencil aria-hidden="true" className="size-4" /> Corregir
        </EditorLink>
      )}
      {/* Descartar solo cuando falló: una pendiente todavía puede llegar bien. */}
      {item.status === 'error' && (
        <PlotDiscardDialog code={nameOf(item) || 'nueva'} plotId={item.id} />
      )}
    </div>
  );
}

export const plotQueueView: QueueView = {
  resource: PLOT_RESOURCE,
  kind: 'Parcela',
  title: titleOf,
  Actions: PlotQueueViewActions,
};
