import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes, useParams } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MesasPage } from '../pages/mesas-page'
import { createMesa, listMesas } from '../lib/mesas-api'
import { mesaLobby, mesaResumo } from '../tests/fixtures'

vi.mock('../lib/mesas-api', () => ({
  listMesas: vi.fn(),
  createMesa: vi.fn(),
}))

const listMock = vi.mocked(listMesas)
const createMock = vi.mocked(createMesa)

function CodeEcho() {
  const { code } = useParams<{ code: string }>()
  return <p>tela entrar: {code}</p>
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/mesas']}>
      <Routes>
        <Route path="/mesas" element={<MesasPage />} />
        <Route path="/mesas/entrar/:code" element={<CodeEcho />} />
        <Route path="/mesas/:id" element={<p>lobby da mesa</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('MesasPage', () => {
  beforeEach(() => {
    listMock.mockReset()
    createMock.mockReset()
  })

  it('mostra estado vazio e ações', async () => {
    listMock.mockResolvedValueOnce([])
    renderPage()

    expect(await screen.findByText(/nenhuma mesa/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/código do convite/i)).toBeInTheDocument()
  })

  it('busca entrada por código digitado', async () => {
    listMock.mockResolvedValueOnce([])
    renderPage()

    await screen.findByText(/nenhuma mesa/i)
    await userEvent.type(screen.getByLabelText(/código do convite/i), 'k7x2mq')
    await userEvent.click(screen.getByRole('button', { name: /entrar com código/i }))

    expect(await screen.findByText('tela entrar: K7X2MQ')).toBeInTheDocument()
  })

  it('lista mesas com papel e contagem de membros', async () => {
    listMock.mockResolvedValueOnce([mesaResumo])
    renderPage()

    const card = await screen.findByText('Ruínas de Undermountain')
    expect(card).toBeInTheDocument()
    expect(screen.getByText(/mestre/i)).toBeInTheDocument()
    expect(screen.getByText(/2 membro/i)).toBeInTheDocument()
  })

  it('cria mesa e navega para o lobby', async () => {
    listMock.mockResolvedValue([])
    createMock.mockResolvedValue({ ...mesaLobby, id: 'mesa-nova' })
    renderPage()

    await screen.findByText(/nenhuma mesa/i)
    await userEvent.type(screen.getByLabelText(/nome da mesa/i), 'Dragon Heist')
    await userEvent.click(screen.getByRole('button', { name: /criar mesa/i }))

    await waitFor(() =>
      expect(createMock).toHaveBeenCalledWith({ name: 'Dragon Heist' }),
    )
    expect(await screen.findByText('lobby da mesa')).toBeInTheDocument()
  })
})
