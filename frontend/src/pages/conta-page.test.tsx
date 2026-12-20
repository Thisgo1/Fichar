import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MemoryRouter } from 'react-router-dom'
import { ContaPage } from './conta-page'
import { ApiError } from '../lib/api'

const changePasswordMock = vi.fn()

vi.mock('../auth/auth-context', () => ({
  useAuth: () => ({
    user: {
      id: '1',
      name: 'Gandalf',
      email: 'gandalf@middleearth.com',
      createdAt: '2026-01-01',
    },
    loading: false,
    login: vi.fn(),
    register: vi.fn(),
    changePassword: changePasswordMock,
    logout: vi.fn(),
  }),
}))

function renderPage() {
  return render(
    <MemoryRouter>
      <ContaPage />
    </MemoryRouter>,
  )
}

describe('ContaPage', () => {
  beforeEach(() => {
    changePasswordMock.mockReset()
  })

  it('exibe os dados do usuário autenticado', () => {
    renderPage()

    expect(screen.getByText('Gandalf')).toBeInTheDocument()
    expect(screen.getByText('gandalf@middleearth.com')).toBeInTheDocument()
  })

  it('bloqueia envio quando as novas senhas não coincidem', async () => {
    renderPage()

    await userEvent.type(screen.getByLabelText('Senha atual'), 'mithrandir')
    await userEvent.type(screen.getByLabelText('Nova senha'), 'nova-senha-1')
    await userEvent.type(screen.getByLabelText('Confirmar nova senha'), 'nova-senha-2')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar nova senha' }))

    expect(screen.getByText('As novas senhas não coincidem')).toBeInTheDocument()
    expect(changePasswordMock).not.toHaveBeenCalled()
  })

  it('altera a senha com sucesso e limpa os campos', async () => {
    changePasswordMock.mockResolvedValueOnce(undefined)
    renderPage()

    const currentInput = screen.getByLabelText('Senha atual') as HTMLInputElement
    const newInput = screen.getByLabelText('Nova senha') as HTMLInputElement
    const confirmInput = screen.getByLabelText('Confirmar nova senha') as HTMLInputElement

    await userEvent.type(currentInput, 'mithrandir')
    await userEvent.type(newInput, 'nova-senha-123')
    await userEvent.type(confirmInput, 'nova-senha-123')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar nova senha' }))

    expect(changePasswordMock).toHaveBeenCalledWith('mithrandir', 'nova-senha-123')
    expect(await screen.findByText('Senha alterada com sucesso!')).toBeInTheDocument()
    expect(currentInput.value).toBe('')
    expect(newInput.value).toBe('')
    expect(confirmInput.value).toBe('')
  })

  it('exibe erro retornado pela API quando a senha atual está incorreta', async () => {
    changePasswordMock.mockRejectedValueOnce(new ApiError(401, 'Senha atual incorreta'))
    renderPage()

    await userEvent.type(screen.getByLabelText('Senha atual'), 'errada')
    await userEvent.type(screen.getByLabelText('Nova senha'), 'nova-senha-123')
    await userEvent.type(screen.getByLabelText('Confirmar nova senha'), 'nova-senha-123')
    await userEvent.click(screen.getByRole('button', { name: 'Salvar nova senha' }))

    expect(await screen.findByText('Senha atual incorreta')).toBeInTheDocument()
  })
})
