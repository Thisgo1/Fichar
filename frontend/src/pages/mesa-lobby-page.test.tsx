import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MesaLobbyPage } from '../pages/mesa-lobby-page'
import { getMesa, regenerarInvite, removeMember } from '../lib/mesas-api'
import { useAuth } from '../auth/auth-context'
import { mesaLobby } from '../tests/fixtures'

vi.mock('../lib/mesas-api', () => ({
  getMesa: vi.fn(),
  regenerarInvite: vi.fn(),
  removeMember: vi.fn(),
  renameMesa: vi.fn(),
  deleteMesa: vi.fn(),
}))

vi.mock('../auth/auth-context', () => ({
  useAuth: vi.fn(),
}))

const getMesaMock = vi.mocked(getMesa)
const regenMock = vi.mocked(regenerarInvite)
const removeMock = vi.mocked(removeMember)
const authMock = vi.mocked(useAuth)

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/mesas/mesa-1']}>
      <Routes>
        <Route path="/mesas/:id" element={<MesaLobbyPage />} />
        <Route path="/mesas" element={<p>lista de mesas</p>} />
        <Route path="/sheets/:id" element={<p>viewer de ficha</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('MesaLobbyPage', () => {
  beforeEach(() => {
    getMesaMock.mockReset()
    regenMock.mockReset()
    removeMock.mockReset()
    authMock.mockReset()
    authMock.mockReturnValue({ user: { id: 'user-mestre', name: 'Thisgrão', email: 'm@e.com', createdAt: '' }, loading: false } as ReturnType<typeof useAuth>)
  })

  it('mestre vê código, controles e links para fichas', async () => {
    getMesaMock.mockResolvedValue(mesaLobby)
    renderPage()

    expect(await screen.findByText('Ruínas de Undermountain')).toBeInTheDocument()
    expect(screen.getByText('K7X2MQ')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /ficha de gandalf/i })).toHaveAttribute('href', '/sheets/sheet-1')
    expect(screen.getByText(/Maio · Mago \(nível 5\)/)).toBeInTheDocument()
  })

  it('mestre regenera o convite', async () => {
    getMesaMock.mockResolvedValue(mesaLobby)
    regenMock.mockResolvedValue({ ...mesaLobby, inviteCode: 'NOVO11' })
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: /regenerar/i }))

    await waitFor(() => expect(regenMock).toHaveBeenCalledWith('mesa-1'))
    expect(await screen.findByText('NOVO11')).toBeInTheDocument()
  })

  it('mestre expulsa jogador', async () => {
    getMesaMock.mockResolvedValue(mesaLobby)
    removeMock.mockResolvedValue(undefined)
    vi.stubGlobal('confirm', () => true)
    renderPage()

    await userEvent.click(await screen.findByRole('button', { name: /remover alice/i }))

    await waitFor(() => expect(removeMock).toHaveBeenCalledWith('mesa-1', 'user-jogador'))
  })

  it('jogador não vê código nem controles de mestre, mas pode sair', async () => {
    getMesaMock.mockResolvedValue({ ...mesaLobby, role: 'JOGADOR', inviteCode: undefined })
    authMock.mockReturnValue({ user: { id: 'user-jogador', name: 'Alice', email: 'a@e.com', createdAt: '' }, loading: false } as ReturnType<typeof useAuth>)
    removeMock.mockResolvedValue(undefined)
    vi.stubGlobal('confirm', () => true)
    renderPage()

    expect(await screen.findByText('Ruínas de Undermountain')).toBeInTheDocument()
    expect(screen.queryByText('K7X2MQ')).not.toBeInTheDocument()
    expect(screen.queryAllByRole('button', { name: /remover/i })).toHaveLength(0)

    await userEvent.click(screen.getByRole('button', { name: /sair da mesa/i }))

    await waitFor(() => expect(removeMock).toHaveBeenCalledWith('mesa-1', 'user-jogador'))
    expect(await screen.findByText('lista de mesas')).toBeInTheDocument()
  })

  it('fora da mesa vê erro', async () => {
    getMesaMock.mockRejectedValue(new Error('boom'))
    renderPage()

    expect(await screen.findByText(/não foi possível carregar|não encontrada/i)).toBeInTheDocument()
  })
})
