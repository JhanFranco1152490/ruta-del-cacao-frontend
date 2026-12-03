'use client';

import { ChevronDown, LogOut, ShieldCheck, UserRound } from 'lucide-react';
import Link from 'next/link';

import { PRIVACY_LINK_PROPS } from '@/components/privacy-policy-link';
import { Button } from '@/components/ui/button';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/ui/menu';

// El correo de la cabecera abre las opciones de la cuenta. Recibe todo por props: el layout no
// lee la sesión.
export function AccountMenu({
  label,
  onOpenAccount,
  onLogout,
  isLoggingOut,
}: {
  // El nombre de la cuenta, o su correo si no tiene nombre.
  label?: string;
  onOpenAccount: () => void;
  onLogout: () => void;
  isLoggingOut: boolean;
}) {
  return (
    <Menu>
      <MenuTrigger
        aria-label={label ? `Cuenta de ${label}` : 'Tu cuenta'}
        render={
          <Button variant="outline" className="h-11 max-w-64 gap-2 px-3" />
        }
      >
        <UserRound aria-hidden="true" className="size-5 shrink-0" />
        <span className="hidden truncate sm:inline">{label}</span>
        <ChevronDown aria-hidden="true" className="size-4 shrink-0" />
      </MenuTrigger>
      <MenuContent>
        <MenuItem onClick={onOpenAccount}>
          <UserRound aria-hidden="true" className="size-4" /> Mi cuenta
        </MenuItem>
        <MenuItem render={<Link {...PRIVACY_LINK_PROPS} />}>
          <ShieldCheck aria-hidden="true" className="size-4" /> Política de
          datos
        </MenuItem>
        <MenuItem onClick={onLogout} disabled={isLoggingOut}>
          <LogOut aria-hidden="true" className="size-4" /> Cerrar sesión
        </MenuItem>
      </MenuContent>
    </Menu>
  );
}
