import { cn } from 'cn';
import Link from 'next/link';
import type { ReactNode } from 'react';

import { PRIVACY_POLICY_PATH } from '@/config/routes';

// La política se abre en otra pestaña: se llega a ella a mitad de un formulario y lo escrito no
// se puede perder.
export const PRIVACY_LINK_PROPS = {
  href: PRIVACY_POLICY_PATH,
  target: '_blank',
  rel: 'noopener',
} as const;

export function PrivacyPolicyLink({
  className,
  children = 'Política de tratamiento de datos personales',
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <Link
      {...PRIVACY_LINK_PROPS}
      className={cn('font-bold text-selva underline', className)}
    >
      {children}
    </Link>
  );
}
