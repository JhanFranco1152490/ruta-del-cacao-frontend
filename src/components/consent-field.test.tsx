import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ConsentField } from './consent-field';

describe('ConsentField', () => {
  it('is an unchecked box with a link to the policy next to it', async () => {
    const onCheckedChange = vi.fn();
    render(
      <ConsentField
        label="Acepto"
        checked={false}
        onCheckedChange={onCheckedChange}
      />,
    );

    const box = screen.getByRole('checkbox', { name: 'Acepto' });
    expect(box).not.toBeChecked();
    expect(
      screen.getByRole('link', {
        name: 'Leer la política de tratamiento de datos personales',
      }),
    ).toHaveAttribute('target', '_blank');

    await userEvent.click(box);
    expect(onCheckedChange).toHaveBeenCalledWith(true);
  });

  it('says what is missing', () => {
    render(
      <ConsentField
        label="Acepto"
        checked={false}
        onCheckedChange={() => {}}
        error="Marca la casilla."
      />,
    );

    expect(screen.getByRole('checkbox')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(screen.getByText('Marca la casilla.')).toBeInTheDocument();
  });
});
