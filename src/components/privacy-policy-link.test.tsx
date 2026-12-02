import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { PrivacyPolicyLink } from './privacy-policy-link';

describe('PrivacyPolicyLink', () => {
  it('opens the policy in another tab, so nothing already typed is lost', () => {
    render(<PrivacyPolicyLink />);

    const link = screen.getByRole('link', {
      name: 'Política de tratamiento de datos personales',
    });
    expect(link).toHaveAttribute('href', '/politica-de-datos');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener');
  });

  it('takes a shorter text where the full name does not fit', () => {
    render(<PrivacyPolicyLink>Política de datos</PrivacyPolicyLink>);

    expect(
      screen.getByRole('link', { name: 'Política de datos' }),
    ).toHaveAttribute('href', '/politica-de-datos');
  });
});
