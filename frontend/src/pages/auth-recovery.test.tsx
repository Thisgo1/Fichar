import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { ForgotPasswordPage } from './forgot-password-page'
import { ResetPasswordPage } from './reset-password-page'
import { VerifyEmailPage } from './verify-email-page'
import * as apiModule from '../lib/api'

vi.mock('../auth/auth-context', () => ({
  useAuth: () => ({
    user: null,
    refreshUser: vi.fn().mockResolvedValue(undefined),
  }),
}))

describe('Fluxos de recuperação e verificação', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('ForgotPasswordPage envia solicitação e exibe confirmação', async () => {
    const spy = vi
      .spyOn(apiModule, 'apiFetch')
      .mockResolvedValueOnce({ message: 'Instruções enviadas.' })

    render(
      <MemoryRouter>
        <ForgotPasswordPage />
      </MemoryRouter>,
    )

    await userEvent.type(screen.getByLabelText('Email'), 'gandalf@middleearth.com')
    await userEvent.click(screen.getByRole('button', { name: 'Enviar link de recuperação' }))

    expect(spy).toHaveBeenCalledWith('/auth/forgot-password', {
      method: 'POST',
      body: { email: 'gandalf@middleearth.com' },
    })
    expect(await screen.findByText('Instruções enviadas.')).toBeInTheDocument()
  })

  it('ResetPasswordPage valida senhas diferentes e envia redefinição', async () => {
    const spy = vi.spyOn(apiModule, 'apiFetch').mockResolvedValueOnce(undefined)

    render(
      <MemoryRouter initialEntries={['/reset-password?token=token-valido-12345']}>
        <Routes>
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Routes>
      </MemoryRouter>,
    )

    await userEvent.type(screen.getByLabelText('Nova senha'), 'senha-forte-1')
    await userEvent.type(screen.getByLabelText('Confirmar nova senha'), 'senha-diferente')
    await userEvent.click(screen.getByRole('button', { name: 'Redefinir senha' }))

    expect(screen.getByText('As senhas não coincidem')).toBeInTheDocument()
    expect(spy).not.toHaveBeenCalled()

    const confirmInput = screen.getByLabelText('Confirmar nova senha')
    await userEvent.clear(confirmInput)
    await userEvent.type(confirmInput, 'senha-forte-1')
    await userEvent.click(screen.getByRole('button', { name: 'Redefinir senha' }))

    expect(spy).toHaveBeenCalledWith('/auth/reset-password', {
      method: 'POST',
      body: { token: 'token-valido-12345', newPassword: 'senha-forte-1' },
    })
    expect(await screen.findByText(/Sua senha foi redefinida com sucesso/i)).toBeInTheDocument()
  })

  it('VerifyEmailPage valida o token da URL automaticamente', async () => {
    const spy = vi.spyOn(apiModule, 'apiFetch').mockResolvedValueOnce(undefined)

    render(
      <MemoryRouter initialEntries={['/verify-email?token=verify-token-12345']}>
        <Routes>
          <Route path="/verify-email" element={<VerifyEmailPage />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(
      await screen.findByText('Seu e-mail foi confirmado com sucesso!'),
    ).toBeInTheDocument()
    expect(spy).toHaveBeenCalledWith('/auth/verify-email', {
      method: 'POST',
      body: { token: 'verify-token-12345' },
    })
  })
})
