import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '../auth/auth-context'
import { setToken } from '../auth/token-storage'
import { ProtectedRoute } from './protected-route'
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

function renderRoutes() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<p>tela de login</p>} />
          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<p>área protegida</p>} />
          </Route>
        </Routes>
      </AuthProvider>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  beforeEach(() => {
    localStorage.clear()
    apiMock.mockReset()
  })

  it('redireciona para /login quando não autenticado', async () => {
    renderRoutes()

    expect(await screen.findByText('tela de login')).toBeInTheDocument()
    expect(screen.queryByText('área protegida')).not.toBeInTheDocument()
  })

  it('renderiza o conteúdo protegido quando autenticado', async () => {
    setToken('token-salvo')
    apiMock.mockResolvedValueOnce({
      id: '1',
      name: 'Gandalf',
      email: 'gandalf@middleearth.com',
      createdAt: '2026-01-01',
    })

    renderRoutes()

    expect(await screen.findByText('área protegida')).toBeInTheDocument()
  })
})
