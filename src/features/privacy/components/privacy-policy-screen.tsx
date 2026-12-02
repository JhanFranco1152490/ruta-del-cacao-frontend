import Link from 'next/link';

import { CacaoMark } from '@/components/brand/cacao-mark';
import { pageContainerClass } from '@/components/page-container';
import {
  POLICY_VERSION,
  PRIVACY_SETTINGS,
  type PrivacySettings,
} from '@/config/privacy';
import { HOME_PATH } from '@/config/routes';

import { buildPolicy, POLICY_INTRO } from '../policy-content';
import { PolicyBlockView } from './policy-block';

// La política de tratamiento de datos: pública, sin cuenta y fuera del marco de la app.
export function PrivacyPolicyScreen({
  settings = PRIVACY_SETTINGS,
}: {
  settings?: PrivacySettings;
}) {
  return (
    <>
      <header className="bg-selva text-crema">
        <Link
          href={HOME_PATH}
          className="mx-auto flex w-full max-w-4xl items-center gap-2 px-4 py-3 sm:px-8"
          aria-label="Ruta del Cacao, inicio"
        >
          <CacaoMark className="size-7 text-oro" />
          <span className="font-serif text-xl">Ruta del Cacao</span>
        </Link>
      </header>
      <main className={pageContainerClass('narrow', 'flex-1 space-y-4')}>
        {!settings.isComplete && (
          <p
            role="note"
            className="rounded-(--radius) bg-warn-bg px-4 py-3 text-sm font-bold text-warn"
          >
            Instalación de demostración: no registres datos de personas reales
          </p>
        )}
        <div>
          <h1 className="font-serif text-3xl leading-tight text-selva">
            Política de tratamiento de datos personales
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {`Versión ${POLICY_VERSION} · Vigente desde ${settings.effectiveDate}`}
          </p>
          <p className="mt-3 leading-relaxed">{POLICY_INTRO}</p>
        </div>
        {buildPolicy(settings).map((section) => (
          <section
            key={section.title}
            className="space-y-3 rounded-xl bg-card p-5 leading-relaxed shadow-card"
          >
            <h2 className="font-serif text-xl text-selva">{section.title}</h2>
            {section.blocks.map((block, index) => (
              <PolicyBlockView key={index} block={block} />
            ))}
          </section>
        ))}
      </main>
    </>
  );
}
