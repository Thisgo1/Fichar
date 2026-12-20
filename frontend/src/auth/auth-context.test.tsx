import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider, useAuth } from './auth-context'
import { getToken, setToken } from './token-storage'
import { apiFetch } from '../lib/api'

vi.mock('../lib/api', () => ({
  apiFetch: vi.fn(),
  ApiError: class ApiError extends Error {
    constructor(public status: number, message: string) {
      super(message)
    }
  },
}))

const apiMock = vi.mocked(apiFetch)

const gandalf = {
  id: '1',
  name: 'Gandalf',
  email: 'gandalf@middleearth.com',
  createdAt: '2026-01-01',
}

function Probe() {
  const { user, loading, login, changePassword, logout } = useAuth()
  if (loading) return <p>carregando</p>
  return (
    <div>
      <p>{user ? user.name : 'deslogado'}</p>
      <button onClick={() => login('gandalf@middleearth.com', 'mithrandir')}>entrar</button>
      <button onClick={() => changePassword('mithrandir', 'nova-senha')}>trocar senha</button>
      <button onClick={() => logout()}>sair</button>
    </div>
  )
}

describe('AuthContext', () => {
  beforeEach(() => {
    localStorage.clear()
    apiMock.mockReset()
  })

  it('começa deslogado quando não há token salvo', async () => {
    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )

    expect(await screen.findByText('deslogado')).toBeInTheDocument()
    expect(apiMock).not.toHaveBeenCalled()
  })

  it('carrega o usuário via /auth/me quando há token salvo', async () => {
    setToken('token-salvo')
    apiMock.mockResolvedValueOnce(gandalf)

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )

    expect(await screen.findByText('Gandalf')).toBeInTheDocument()
    expect(apiMock).toHaveBeenCalledWith('/auth/me')
  })

  it('descarta token inválido ao falhar o /auth/me', async () => {
    setToken('token-lixo')
    apiMock.mockRejectedValueOnce(new Error('Token inválido'))

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )

    expect(await screen.findByText('deslogado')).toBeInTheDocument()
    expect(getToken()).toBeNull()
  })

  it('login salva o token e define o usuário', async () => {
    apiMock.mockResolvedValueOnce({ user: gandalf, token: 'novo-token' })

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )
    await screen.findByText('deslogado')

    await userEvent.click(screen.getByText('entrar'))

    expect(await screen.findByText('Gandalf')).toBeInTheDocument()
    expect(getToken()).toBe('novo-token')
    expect(apiMock).toHaveBeenCalledWith('/auth/login', {
      method: 'POST',
      body: { email: 'gandalf@middleearth.com', password: 'mithrandir' },
    })
  })

  it('logout limpa usuário e token', async () => {
    apiMock.mockResolvedValueOnce({ user: gandalf, token: 'novo-token' })

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )
    await screen.findByText('deslogado')
    await userEvent.click(screen.getByText('entrar'))
    expect(await screen.findByText('Gandalf')).toBeInTheDocument()

    await userEvent.click(screen.getByText('sair'))

    expect(await screen.findByText('deslogado')).toBeInTheDocument()
    expect(getToken()).toBeNull()
  })

  it('changePassword envia PATCH /auth/password', async () => {
    apiMock.mockResolvedValueOnce(undefined)

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    )
    await screen.findByText('deslogado')

    await userEvent.click(screen.getByText('trocar senha'))

    expect(apiMock).toHaveBeenCalledWith('/auth/password', {
      method: 'PATCH',
      body: { currentPassword: 'mithrandir', newPassword: 'nova-senha' },
    })
  })
})
