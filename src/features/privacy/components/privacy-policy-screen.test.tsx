import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { readPrivacySettings } from '@/config/privacy';

import { PrivacyPolicyScreen } from './privacy-policy-screen';

const configured = readPrivacySettings({
  name: 'Asociación de Prueba',
  nit: '900000000-0',
  address: 'Calle 1 # 2-3',
  city: 'Cúcuta',
  email: 'datos@example.com',
  phone: '3000000000',
  effectiveDate: '2 de diciembre de 2026',
});

const DEMO_NOTICE =
  'Instalación de demostración: no registres datos de personas reales';

describe('PrivacyPolicyScreen', () => {
  it('shows the seven sections of the policy and its version', () => {
    render(<PrivacyPolicyScreen settings={configured} />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Política de tratamiento de datos personales',
      }),
    ).toBeInTheDocument();
    const sections = screen
      .getAllByRole('heading', { level: 2 })
      .map((heading) => heading.textContent);
    expect(sections).toEqual([
      '1. Responsable, alcance y marco legal',
      '2. Datos y finalidad',
      '3. Quién puede ver los datos',
      '4. Autorización, datos sensibles y menores de edad',
      '5. Derechos de los titulares y cómo ejercerlos',
      '6. Encargados, transmisión y seguridad',
      '7. Conservación, supresión y vigencia',
    ]);
    expect(
      screen.getByText('Versión 1.0 · Vigente desde 2 de diciembre de 2026'),
    ).toBeInTheDocument();
  });

  it('names the association as responsible, without the demo notice', () => {
    render(<PrivacyPolicyScreen settings={configured} />);

    expect(
      screen.getByText(
        'Asociación de Prueba, NIT 900000000-0, Calle 1 # 2-3, Cúcuta. Teléfono 3000000000. Correo para asuntos de datos personales: datos@example.com.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText(DEMO_NOTICE)).not.toBeInTheDocument();
  });

  it('warns that an unconfigured installation is a demo', () => {
    render(<PrivacyPolicyScreen settings={readPrivacySettings({})} />);

    expect(screen.getByText(DEMO_NOTICE)).toBeInTheDocument();
    expect(
      screen.getByText('Versión 1.0 · Vigente desde (sin configurar)'),
    ).toBeInTheDocument();
  });

  it('keeps every cell of a table next to its column name', () => {
    render(<PrivacyPolicyScreen settings={configured} />);

    const [dataTable] = screen.getAllByRole('table');
    const row = within(dataTable).getByRole('row', { name: /Compradores/ });
    const labels = Array.from(row.querySelectorAll('[data-column]')).map(
      (label) => label.textContent,
    );
    expect(labels).toEqual(['Titular', 'Datos', 'Para qué se usan']);
  });
});
