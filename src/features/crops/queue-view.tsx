import { Pencil } from 'lucide-react';

import { EditorLink } from '@/components/editor-link';
import type { QueueView } from '@/components/sync-tray/queue-view';
import { buttonVariants } from '@/components/ui/button';
import type { QueueItem } from '@/lib/offline/db';

import { characterizationPath } from './characterization-paths';
import {
  CHARACTERIZATION_RESOURCE,
  type CharacterizationPayload,
} from './characterization-queue';
import { CharacterizationDiscardDialog } from './components/characterization-discard-dialog';
import { CHARACTERIZATION_PLOT_DELETED_CODE } from './sync-adapter';

const contextOf = (item: QueueItem) =>
  (item.payload as CharacterizationPayload).context;

function CharacterizationQueueViewActions({
  item,
  onNavigate,
}: {
  item: QueueItem;
  onNavigate: () => void;
}) {
  const context = contextOf(item);
  // El padre de toda ficha encolada es su parcela.
  const plotId = item.parentId!;
  const correctable =
    context && item.errorCode !== CHARACTERIZATION_PLOT_DELETED_CODE;
  return (
    <div className="flex flex-wrap gap-3">
      {correctable && (
        <EditorLink
          aria-label={`Corregir ${context.plotLabel}`}
          className={buttonVariants({ variant: 'outline', className: 'h-11' })}
          href={characterizationPath(plotId, context.farmId)}
          onClick={onNavigate}
        >
          <Pencil aria-hidden="true" className="size-4" /> Corregir
        </EditorLink>
      )}
      {item.status === 'error' && (
        <CharacterizationDiscardDialog
          code={context?.plotLabel ?? 'esta parcela'}
          plotId={plotId}
        />
      )}
    </div>
  );
}

export const characterizationQueueView: QueueView = {
  resource: CHARACTERIZATION_RESOURCE,
  kind: 'Caracterización',
  title: (item) => contextOf(item)?.plotLabel ?? 'de una parcela',
  Actions: CharacterizationQueueViewActions,
};
