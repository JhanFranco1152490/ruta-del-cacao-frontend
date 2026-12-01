// @vitest-environment node
import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

// El Service Worker junta `serwist` con la caché por defecto de `@serwist/turbopack`. Si se instalan
// dos copias de `serwist` (basta con que un paquete del que dependen quede en dos versiones), la
// pantalla de «necesita conexión» deja de salir: la librería reconoce sus estrategias con
// `instanceof`, que falla entre copias. Se arregla con `pnpm dedupe`.
describe('the service worker libraries', () => {
  it('are installed once each, so the offline fallback reaches every cache', () => {
    const lock = readFileSync('pnpm-lock.yaml', 'utf8');
    // El último bloque es el de las dependencias del proyecto; antes va el del propio gestor.
    const installed = lock.slice(lock.lastIndexOf('\nsnapshots:'));

    const copies = [
      ...installed.matchAll(/^ {2}'?(serwist|@serwist\/[a-z-]+)@/gm),
    ].map(([, name]) => name);

    expect(copies).toContain('serwist');
    expect(copies).toEqual([...new Set(copies)]);
  });
});
