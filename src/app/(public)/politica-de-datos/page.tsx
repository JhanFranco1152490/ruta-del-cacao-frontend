import type { Metadata } from 'next';

import { PrivacyPolicyScreen } from '@/features/privacy/components/privacy-policy-screen';

export const metadata: Metadata = {
  title: 'Política de datos personales',
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyScreen />;
}
