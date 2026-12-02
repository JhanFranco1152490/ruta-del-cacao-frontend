'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';

import { NAV_ITEMS, navItemForPath } from '@/config/navigation';

export const APP_TITLE = 'Ruta del Cacao';

// El título que lleva la pestaña del navegador en una ruta: «Lotes · Ruta del Cacao». Sin sección
// (la entrada, `/`) queda el de la aplicación.
export function sectionTitle(pathname: string): string {
  const item = navItemForPath(NAV_ITEMS, pathname);
  return item ? `${item.label} · ${APP_TITLE}` : APP_TITLE;
}

// Pone el título de la pestaña según la sección en que está la persona: sin él, todas las pantallas
// se llaman igual en la pestaña, en el historial y para el lector de pantalla.
export function useSectionTitle() {
  const pathname = usePathname();
  useEffect(() => {
    document.title = sectionTitle(pathname);
  }, [pathname]);
}
