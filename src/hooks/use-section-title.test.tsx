import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { mockLocation, resetLocation } from '@/test/router';

import { APP_TITLE, sectionTitle, useSectionTitle } from './use-section-title';

vi.mock(
  'next/navigation',
  async () => (await import('@/test/router')).navigation,
);

describe('sectionTitle', () => {
  it('nombra la sección de la ruta', () => {
    expect(sectionTitle('/lotes')).toBe(`Lotes · ${APP_TITLE}`);
  });

  it('una ruta hija lleva el nombre de su sección', () => {
    expect(sectionTitle('/lotes/detalle')).toBe(`Lotes · ${APP_TITLE}`);
  });

  it('la entrada, que no es una sección, lleva el nombre de la aplicación', () => {
    expect(sectionTitle('/')).toBe(APP_TITLE);
  });
});

describe('useSectionTitle', () => {
  afterEach(resetLocation);

  it('pone el título de la sección en la pestaña', () => {
    mockLocation.path = '/ventas';
    renderHook(() => useSectionTitle());
    expect(document.title).toBe(`Ventas · ${APP_TITLE}`);
  });
});
