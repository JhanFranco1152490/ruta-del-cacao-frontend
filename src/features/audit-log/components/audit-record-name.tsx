import type { AuditEntry } from '../api';

// El nombre del registro; si se puede abrir su historial, es el botón que lo abre. De una cuenta
// eliminada puede no quedar con qué pedirlo.
export function AuditRecordName({
  entry,
  onShow,
}: {
  entry: AuditEntry;
  onShow?: (entry: AuditEntry) => void;
}) {
  const { id, label } = entry.record;
  if (!onShow || !id) return <span className="block">{label}</span>;
  return (
    <button
      aria-label={`Ver el historial de ${label}`}
      className="block rounded-sm text-left font-bold wrap-anywhere text-selva underline underline-offset-4 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-cobre max-md:min-h-11"
      onClick={() => onShow(entry)}
      title="Ver el historial de este registro"
      type="button"
    >
      {label}
    </button>
  );
}
