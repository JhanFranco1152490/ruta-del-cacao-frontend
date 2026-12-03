import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { apiError, buildSession } from '@/test/factories';
import { csrfHandler, apiUrl } from '@/test/handlers';
import { renderWithProviders } from '@/test/render';
import { router } from '@/test/router';
import { server } from '@/test/server';

import { SessionGuard } from './session-guard';

vi.mock('next/navigation', () => ({ useRouter: () => router }));

const ME = apiUrl('/api/auth/me');
const ACCEPTANCE = apiUrl('/api/auth/privacy-policy/acceptance');
const TITLE = 'Antes de continuar';
const CHECKBOX = 'Leí y acepto la política de tratamiento de datos personales';

const pending = buildSession({ policy_accepted: false });

function renderGuard(session: unknown = pending) {
  server.use(
    csrfHandler,
    http.get(ME, () => HttpResponse.json(session as never)),
  );
  return renderWithProviders(
    <SessionGuard>
      <label>
        Nota <input />
      </label>
    </SessionGuard>,
  );
}

async function acceptTerms() {
  const user = userEvent.setup();
  await user.click(await screen.findByRole('checkbox', { name: CHECKBOX }));
  await user.click(screen.getByRole('button', { name: 'Aceptar y continuar' }));
}

beforeEach(() => {
  vi.clearAllMocks();
  window.localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('the acceptance screen', () => {
  it('asks an account that has not accepted the current version, and cannot be dismissed', async () => {
    renderGuard();

    const gate = await screen.findByRole('dialog', { name: TITLE });
    await userEvent.keyboard('{Escape}');

    expect(gate).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Cerrar ventana' }),
    ).not.toBeInTheDocument();
  });

  it('does not accept without the box checked', async () => {
    let calls = 0;
    server.use(
      http.post(ACCEPTANCE, () => {
        calls++;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderGuard();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Aceptar y continuar' }),
    );

    expect(
      await screen.findByText('Marca la casilla para continuar.'),
    ).toBeInTheDocument();
    expect(calls).toBe(0);
  });

  it('records the version the app shows and closes without remounting what is behind', async () => {
    let body: unknown;
    server.use(
      http.post(ACCEPTANCE, async ({ request }) => {
        body = await request.json();
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderGuard();
    await screen.findByRole('dialog', { name: TITLE });
    const note = screen.getByRole<HTMLInputElement>('textbox', {
      name: 'Nota',
      hidden: true,
    });
    note.value = 'a medio escribir';

    await acceptTerms();

    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
    expect(body).toEqual({ version: '1.0' });
    expect(screen.getByRole('textbox', { name: 'Nota' })).toBe(note);
    expect(note.value).toBe('a medio escribir');
  });

  it('asks to reload when the server already has another version', async () => {
    server.use(
      http.post(ACCEPTANCE, () => apiError(409, 'policy_version_outdated')),
    );
    renderGuard();

    await acceptTerms();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La política cambió. Recarga la página',
    );
    expect(
      screen.getByRole('button', { name: 'Recargar la página' }),
    ).toBeInTheDocument();
  });

  it('keeps the screen and says so when the acceptance cannot be sent', async () => {
    server.use(http.post(ACCEPTANCE, () => HttpResponse.error()));
    renderGuard();

    await acceptTerms();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Revisa tu conexión',
    );
    expect(screen.getByRole('dialog', { name: TITLE })).toBeInTheDocument();
  });

  it('lets the person sign out instead', async () => {
    server.use(
      http.post(
        apiUrl('/api/auth/logout'),
        () => new HttpResponse(null, { status: 204 }),
      ),
    );
    renderGuard();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Cerrar sesión' }),
    );

    await waitFor(() =>
      expect(router.replace).toHaveBeenCalledWith('/iniciar-sesion'),
    );
  });

  it('does not ask an account that already accepted', async () => {
    renderGuard(buildSession());

    expect(
      await screen.findByRole('textbox', { name: 'Nota' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('counts a session without the field as accepted', async () => {
    const { user } = buildSession();
    renderGuard({
      user: { ...user, policy_accepted: undefined, policy_version: undefined },
    });

    expect(
      await screen.findByRole('textbox', { name: 'Nota' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('does not interrupt field work without a connection', async () => {
    vi.spyOn(window.navigator, 'onLine', 'get').mockReturnValue(false);
    renderGuard();

    expect(
      await screen.findByRole('textbox', { name: 'Nota' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
