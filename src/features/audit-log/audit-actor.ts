import type { AuditEntry } from './api';

// Un cambio sin usuario tiene dos motivos: lo hizo el sistema, o la cuenta que lo hizo ya no existe.
export const actorName = ({
  actor,
  by_system,
}: Pick<AuditEntry, 'actor' | 'by_system'>) =>
  actor?.full_name ?? (by_system ? 'Sistema' : 'Cuenta eliminada');
