import type { PrivacySettings } from '@/config/privacy';

import type { PolicySection } from './policy-blocks';
import {
  processorsSection,
  retentionSection,
  rightsSection,
} from './policy-sections-guarantees';
import {
  accessSection,
  authorizationSection,
  dataSection,
  responsibleSection,
} from './policy-sections-treatment';

export type { PolicyBlock, PolicySection } from './policy-blocks';

// El texto de la política de tratamiento de datos. Un cambio importante en sus secciones sube
// `POLICY_VERSION` y la versión vigente del servidor: así se vuelve a pedir la aceptación.

export const POLICY_INTRO =
  'Esta política explica qué datos personales recoge esta aplicación de gestión y trazabilidad de la producción de cacao, para qué los usa, cómo los protege y cómo sus titulares pueden conocerlos, corregirlos o pedir que se borren, en cumplimiento de la Ley 1581 de 2012.';

export function buildPolicy(settings: PrivacySettings): PolicySection[] {
  return [
    responsibleSection(settings),
    dataSection(),
    accessSection(),
    authorizationSection(),
    rightsSection(),
    processorsSection(),
    retentionSection(settings),
  ];
}
