import type { AuditEntry, AuditOptions } from './api';

// Un volteo o una medición se nombran dentro de su lote («Lote … · volteo»), pero el historial es
// el de todo el proceso de ese lote.
const PART_SUFFIX = / · (volteo|bitácora)$/;

// Cómo se llama el registro según su cambio más reciente.
export const recordName = (entries: readonly AuditEntry[]) =>
  entries[0]?.record.label.replace(PART_SUFFIX, '') ?? null;

export type RecordHistory = { title: string; name: string | null };

// El aviso de que se mira un solo registro. El nombre sale de sus cambios, nunca de la dirección:
// puede ser el de una persona. Mientras llega la respuesta siguen a la vista los de la anterior,
// así que solo se miran los de este registro.
export function recordHistory(
  recordId: string | null,
  recordType: string | null,
  options: AuditOptions | undefined,
  entries: readonly AuditEntry[],
): RecordHistory | null {
  if (!recordId) return null;
  const type = options?.record_types.find(({ value }) => value === recordType);
  return {
    title: type
      ? `Historial de un registro de ${type.label}`
      : 'Historial de un registro',
    name: recordName(entries.filter(({ record }) => record.id === recordId)),
  };
}
