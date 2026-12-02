import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';

import type { MovementInput } from './api';
import type { FarmChoice } from './input-options';
import { useMovementForm } from './use-movement-form';

const input = {
  id: 'i1',
  name: 'Urea 46 %',
  unit: 'kg',
  package_type: null,
  package_size: null,
} as unknown as MovementInput;

const farm = (id: string, active = true): FarmChoice => ({
  id,
  name: `Finca ${id}`,
  is_active: active,
});

function farmOf(farms: FarmChoice[], chosen: string | null) {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result } = renderHook(
    () =>
      useMovementForm({
        kind: 'entry',
        input,
        farms,
        farm: chosen,
        onSaved: () => undefined,
      }),
    { wrapper },
  );
  return result.current.farmId;
}

describe('useMovementForm: la finca con la que abre', () => {
  it('trae la única finca activa elegida', () => {
    expect(farmOf([farm('f1'), farm('f2', false)], null)).toBe('f1');
  });

  it('con varias fincas activas no elige ninguna', () => {
    expect(farmOf([farm('f1'), farm('f2')], null)).toBeNull();
  });

  it('respeta la finca elegida en la lista', () => {
    expect(farmOf([farm('f1'), farm('f2')], 'f2')).toBe('f2');
  });
});
