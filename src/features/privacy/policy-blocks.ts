// Las piezas con las que se escribe el texto de la política.

export type PolicyBlock =
  | { kind: 'text'; label?: string; text?: string }
  | { kind: 'list'; items: string[] }
  | { kind: 'table'; columns: string[]; rows: string[][] };

export type PolicySection = { title: string; blocks: PolicyBlock[] };

export const text = (value: string): PolicyBlock => ({
  kind: 'text',
  text: value,
});
export const labelled = (label: string, value?: string): PolicyBlock => ({
  kind: 'text',
  label,
  text: value,
});
export const list = (...items: string[]): PolicyBlock => ({
  kind: 'list',
  items,
});
