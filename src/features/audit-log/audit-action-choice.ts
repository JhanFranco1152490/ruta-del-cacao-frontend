import type { AuditActionGroup, AuditOptions } from './api';

// Se filtra por una clase de acción, de cualquier registro, o por una acción exacta del tipo
// elegido. Van en una sola lista, así que su valor dice cuál de las dos es.
export type ActionChoice = {
  actionGroup: AuditActionGroup | null;
  action: string | null;
};

// Un registro por clase para que TypeScript avise si el servidor suma una y aquí falta.
const KNOWN_GROUPS: Record<AuditActionGroup, true> = {
  added: true,
  changed: true,
  removed: true,
};

export const AUDIT_ACTION_GROUPS = Object.keys(
  KNOWN_GROUPS,
) as AuditActionGroup[];

const isActionGroup = (value: string): value is AuditActionGroup =>
  Object.hasOwn(KNOWN_GROUPS, value);

const GROUP_PREFIX = 'group:';
const ACTION_PREFIX = 'action:';
const NO_CHOICE: ActionChoice = { actionGroup: null, action: null };

export function actionValue({ actionGroup, action }: ActionChoice) {
  if (action) return `${ACTION_PREFIX}${action}`;
  return actionGroup ? `${GROUP_PREFIX}${actionGroup}` : '';
}

export function parseActionValue(value: string): ActionChoice {
  if (value.startsWith(ACTION_PREFIX)) {
    return { actionGroup: null, action: value.slice(ACTION_PREFIX.length) };
  }
  const group = value.slice(GROUP_PREFIX.length);
  return value.startsWith(GROUP_PREFIX) && isActionGroup(group)
    ? { actionGroup: group, action: null }
    : NO_CHOICE;
}

export type ActionSelectGroup = {
  label: string;
  options: { value: string; label: string }[];
};

// Lo que ofrece la lista de acciones: las clases siempre, y las del tipo elegido si tiene.
export function actionSelectGroups(
  options: AuditOptions | undefined,
  recordType: string | null,
): ActionSelectGroup[] {
  if (!options) return [];
  const general = {
    label: 'En general',
    options: options.action_groups.map(({ value, label }) => ({
      value: `${GROUP_PREFIX}${value}`,
      label,
    })),
  };
  const type = options.record_types.find(({ value }) => value === recordType);
  if (!type || type.actions.length === 0) return [general];
  const own = type.actions.map(({ value, label }) => ({
    value: `${ACTION_PREFIX}${value}`,
    label,
  }));
  return [general, { label: `Acciones de ${type.label}`, options: own }];
}
