'use client';

import { useSession } from '@/hooks/use-session';

import { useHarvestCollectors } from '../api';
import { useHarvestSources } from '../use-harvest-sources';

// Deja en el dispositivo lo que pide el formulario de cosecha (parcelas, fichas y recolectores) con
// solo abrir la lista: en campo se llega a registrar sin haber abierto antes el formulario con
// conexión. No pinta nada; las lecturas son las mismas del formulario y guardan su propia copia.
export function HarvestCaptureWarmup() {
  const { data: user } = useSession();
  useHarvestSources();
  // La cuenta técnica pide los recolectores del productor de la parcela que elija.
  useHarvestCollectors(user?.id, null, { enabled: !user?.is_superuser });
  return null;
}
