'use client';

import { POLICY_VERSION } from '@/config/privacy';
import { isApiError } from '@/lib/api/errors';

import { useConfirmActivation } from '../api';
import {
  POLICY_CONSENT_LABEL,
  POLICY_OUTDATED_CODE,
  POLICY_OUTDATED_MESSAGE,
} from '../policy-consent';
import { NewPasswordForm } from './new-password-form';

const INVALID_LINK =
  'El enlace de activación no es válido o venció; pide a quien creó tu cuenta que reenvíe la activación.';

function activationError(error: unknown) {
  if (!isApiError(error)) return undefined;
  if (error.code === 'invalid_activation_token') return INVALID_LINK;
  if (error.code === POLICY_OUTDATED_CODE) return POLICY_OUTDATED_MESSAGE;
  return undefined;
}

export function ActivationConfirmForm({
  uid,
  token,
}: {
  uid?: string;
  token?: string;
}) {
  const confirm = useConfirmActivation();
  return (
    <NewPasswordForm
      key={`${uid}:${token}`}
      uid={uid}
      token={token}
      confirm={(body) =>
        confirm.mutateAsync({
          ...body,
          accepted_policy_version: POLICY_VERSION,
        })
      }
      consent={{
        label: POLICY_CONSENT_LABEL,
        missingMessage: 'Marca la casilla para activar tu cuenta.',
      }}
      submitLabel="Activar cuenta"
      invalidLinkMessage={INVALID_LINK}
      invalidTokenCode="invalid_activation_token"
      successMessage="Tu cuenta fue activada. Ya puedes iniciar sesión."
      fallbackMessage="No fue posible activar tu cuenta. Revisa tu conexión e inténtalo de nuevo."
      errorMessage={activationError}
    />
  );
}
