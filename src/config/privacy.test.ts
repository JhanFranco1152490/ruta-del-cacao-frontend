import { describe, expect, it } from 'vitest';

import { POLICY_VERSION, readPrivacySettings, UNCONFIGURED } from './privacy';

const COMPLETE = {
  name: 'Asociación de Prueba',
  nit: '900000000-0',
  address: 'Calle 1 # 2-3',
  city: 'Cúcuta',
  email: 'datos@example.com',
  phone: '3000000000',
  effectiveDate: '2 de diciembre de 2026',
};

describe('readPrivacySettings', () => {
  it('is complete with every value, and the area has a default', () => {
    const settings = readPrivacySettings(COMPLETE);

    expect(settings.isComplete).toBe(true);
    expect(settings.name).toBe('Asociación de Prueba');
    expect(settings.area).toBe('Administración de la asociación');
  });

  it('takes the configured area', () => {
    const settings = readPrivacySettings({ ...COMPLETE, area: 'Secretaría' });

    expect(settings.area).toBe('Secretaría');
  });

  it.each(Object.keys(COMPLETE))(
    'counts a missing or blank %s as unconfigured',
    (key) => {
      for (const value of [undefined, '', '   ']) {
        const settings = readPrivacySettings({ ...COMPLETE, [key]: value });

        expect(settings.isComplete).toBe(false);
        expect(settings[key as keyof typeof COMPLETE]).toBe(UNCONFIGURED);
      }
    },
  );

  it('declares the version of the text it shows', () => {
    expect(POLICY_VERSION).toBe('1.0');
  });
});
