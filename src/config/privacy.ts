// Los datos de quien responde por los datos personales en esta instalación. Cada despliegue los da
// con variables `NEXT_PUBLIC_*`, que se incrustan al compilar: por eso cada una se lee con su
// nombre completo. Si falta alguna, la política avisa que la instalación es de demostración.

// La versión del texto que muestra la aplicación. Se envía al aceptar, para que el servidor no
// registre la aceptación de un texto distinto del vigente.
export const POLICY_VERSION = '1.0';

export const UNCONFIGURED = '(sin configurar)';
const DEFAULT_AREA = 'Administración de la asociación';

const REQUIRED = [
  'name',
  'nit',
  'address',
  'city',
  'email',
  'phone',
  'effectiveDate',
] as const;

type RequiredKey = (typeof REQUIRED)[number];

export type PrivacyValues = Partial<Record<RequiredKey | 'area', string>>;

export type PrivacySettings = Record<RequiredKey | 'area', string> & {
  isComplete: boolean;
};

export function readPrivacySettings(values: PrivacyValues): PrivacySettings {
  const settings = {
    area: values.area?.trim() || DEFAULT_AREA,
    isComplete: true,
  } as PrivacySettings;
  for (const key of REQUIRED) {
    const value = values[key]?.trim();
    settings[key] = value || UNCONFIGURED;
    if (!value) settings.isComplete = false;
  }
  return settings;
}

export const PRIVACY_SETTINGS = readPrivacySettings({
  name: process.env.NEXT_PUBLIC_ASSOCIATION_NAME,
  nit: process.env.NEXT_PUBLIC_ASSOCIATION_NIT,
  address: process.env.NEXT_PUBLIC_ASSOCIATION_ADDRESS,
  city: process.env.NEXT_PUBLIC_ASSOCIATION_CITY,
  email: process.env.NEXT_PUBLIC_PRIVACY_EMAIL,
  phone: process.env.NEXT_PUBLIC_PRIVACY_PHONE,
  effectiveDate: process.env.NEXT_PUBLIC_PRIVACY_EFFECTIVE_DATE,
  area: process.env.NEXT_PUBLIC_PRIVACY_AREA,
});
