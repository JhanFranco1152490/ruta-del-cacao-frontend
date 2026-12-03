import { describe, expect, it } from 'vitest';

import { OFFLINE_PRECACHE_ROUTES } from './offline-routes';

describe('OFFLINE_PRECACHE_ROUTES', () => {
  it('saves the entry of the app, so the installed app opens without a connection', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toContain('/');
  });

  it('saves the fixed farm screens, whose id travels in the address', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toEqual(
      expect.arrayContaining([
        '/fincas/detalle',
        '/fincas/editar',
        '/fincas/parcelas/nueva',
        '/fincas/parcelas/editar',
        '/fincas/parcelas/caracterizacion',
      ]),
    );
  });

  it('saves the page of the history, which only shows data with a connection but must open to say so', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toContain(
      '/fincas/parcelas/caracterizacion/historial',
    );
  });

  it('saves the inputs, read from the device copy, and the page of their movements, that must open to say it needs a connection', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toEqual(
      expect.arrayContaining(['/insumos', '/insumos/movimientos']),
    );
  });

  it('saves the activities, read from the device copy of each month, and the screen that records one in the field', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toEqual(
      expect.arrayContaining(['/actividades', '/actividades/realizar']),
    );
  });

  it('saves the screen that records the result of a monitoring in the field', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toContain('/sanidad/monitoreo');
  });

  it('saves the health section and its field sheet: the history opens from the device copy', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toEqual(
      expect.arrayContaining(['/sanidad', '/sanidad/monitoreo']),
    );
  });

  it('saves the post-harvest infrastructure, read from the device copy', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toContain('/infraestructura');
  });

  it('saves the postharvest parameters, read from the device copy', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toContain('/parametros-poscosecha');
  });

  it('saves the fermentation work list, its field screen and the lot detail', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toEqual(
      expect.arrayContaining([
        '/fermentacion',
        '/fermentacion/volteo',
        '/lotes/detalle',
      ]),
    );
  });

  it('saves the quality work list, read from the device copy', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toContain('/calidad');
  });

  it('saves the warehouse screen, read from the device copy', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toContain('/bodega');
  });

  it('saves the drying work list and its field screen', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toEqual(
      expect.arrayContaining(['/secado', '/secado/bitacora']),
    );
  });

  it('saves the buyer directory, read from the device copy', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toContain('/compradores');
  });

  // Registrar una venta necesita conexión, así que su formulario no se guarda.
  it('saves the sale list and detail, but not the sale form', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toContain('/ventas');
    expect(OFFLINE_PRECACHE_ROUTES).toContain('/ventas/detalle');
    expect(OFFLINE_PRECACHE_ROUTES).not.toContain('/ventas/registrar');
  });

  it('saves the personal data policy, which anyone may need to read without a connection', () => {
    expect(OFFLINE_PRECACHE_ROUTES).toContain('/politica-de-datos');
  });

  it('no longer saves the page of the retired section', () => {
    expect(OFFLINE_PRECACHE_ROUTES).not.toContain('/mi-productor');
  });

  it('never saves the sign-in page or the old panel', () => {
    expect(OFFLINE_PRECACHE_ROUTES).not.toContain('/iniciar-sesion');
    expect(OFFLINE_PRECACHE_ROUTES).not.toContain('/panel');
  });

  it('does not save the public traceability of a lot: its code travels in the path and it needs a connection', () => {
    expect(
      OFFLINE_PRECACHE_ROUTES.filter((route) =>
        route.startsWith('/trazabilidad'),
      ),
    ).toEqual([]);
  });
});
