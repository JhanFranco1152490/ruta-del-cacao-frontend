'use client';

import { useState, type FormEvent } from 'react';

import { ConsentField } from '@/components/consent-field';
import { FormMessage } from '@/components/form-message';
import { SubmitButton } from '@/components/submit-button';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { isApiError } from '@/lib/api/errors';

import { useAcceptPolicy } from '../api';
import {
  POLICY_CONSENT_LABEL,
  POLICY_OUTDATED_CODE,
  POLICY_OUTDATED_MESSAGE,
} from '../policy-consent';
import { useSignOut } from '../use-sign-out';

const SEND_FAILURE =
  'No fue posible guardar tu aceptación. Revisa tu conexión e inténtalo de nuevo.';

// Pantalla completa que no se cierra: se acepta o se cierra sesión.
export function PolicyDialog() {
  const accept = useAcceptPolicy();
  const signOut = useSignOut();
  const [checked, setChecked] = useState(false);
  const [missing, setMissing] = useState(false);
  const outdated =
    isApiError(accept.error) && accept.error.code === POLICY_OUTDATED_CODE;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setMissing(!checked);
    if (checked && !accept.isPending) accept.mutate();
  };

  return (
    <Dialog open closeOnBack={false} disablePointerDismissal>
      <DialogContent
        showCloseButton={false}
        className="h-dvh max-h-dvh max-w-full rounded-none sm:max-w-full"
      >
        <form
          onSubmit={submit}
          noValidate
          className="m-auto w-full max-w-md space-y-4"
        >
          <DialogTitle className="font-serif text-3xl leading-tight text-selva">
            Antes de continuar
          </DialogTitle>
          <DialogDescription className="text-base leading-relaxed">
            Para seguir usando la aplicación necesitamos tu autorización para
            tratar tus datos personales. La política dice qué datos se guardan,
            para qué se usan, quién los puede ver y cómo pedir que se corrijan o
            se borren.
          </DialogDescription>
          <ConsentField
            label={POLICY_CONSENT_LABEL}
            checked={checked}
            onCheckedChange={setChecked}
            error={
              missing && !checked
                ? 'Marca la casilla para continuar.'
                : undefined
            }
          />
          <FormMessage>
            {outdated
              ? POLICY_OUTDATED_MESSAGE
              : accept.isError
                ? SEND_FAILURE
                : signOut.isError
                  ? 'No fue posible cerrar sesión. Inténtalo de nuevo.'
                  : ''}
          </FormMessage>
          {outdated ? (
            <Button
              type="button"
              size="office"
              className="w-full"
              onClick={() => window.location.reload()}
            >
              Recargar la página
            </Button>
          ) : (
            <SubmitButton pending={accept.isPending}>
              Aceptar y continuar
            </SubmitButton>
          )}
          <Button
            type="button"
            variant="outline"
            size="office"
            className="w-full"
            disabled={signOut.isPending}
            onClick={signOut.signOut}
          >
            Cerrar sesión
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
