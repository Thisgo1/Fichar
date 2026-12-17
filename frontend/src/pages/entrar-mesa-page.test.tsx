import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { EntrarMesaPage } from '../pages/entrar-mesa-page'
import { getConvitePreview, joinMesa } from '../lib/mesas-api'
import { listSheets } from '../lib/sheets-api'
import { ApiError } from '../lib/api'
import { sampleSheet, mesaLobby } from '../tests/fixtures'
import type { SheetDto } from '../sheets/types'

const npcSheet: SheetDto = { ...sampleSheet, id: 'sheet-npc', kind: 'NPC', name: 'Tharivol' }

vi.mock('../lib/mesas-api', () => ({
  getConvitePreview: vi.fn(),
  joinMesa: vi.fn(),
}))

vi.mock('../lib/sheets-api', () => ({
  listSheets: vi.fn(),
}))

const previewMock = vi.mocked(getConvitePreview)
const joinMock = vi.mocked(joinMesa)
const sheetsMock = vi.mocked(listSheets)

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/mesas/entrar/K7X2MQ']}>
      <Routes>
        <Route path="/mesas/entrar/:code" element={<EntrarMesaPage />} />
        <Route path="/mesas/:id" element={<p>lobby da mesa</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('EntrarMesaPage', () => {
  beforeEach(() => {
    previewMock.mockReset()
    joinMock.mockReset()
    sheetsMock.mockReset()
  })

  it('mostra preview da mesa e as próprias fichas para escolher', async () => {
    previewMock.mockResolvedValueOnce({ mesaId: 'mesa-1', name: 'Mesa Mágica', ownerName: 'Thisgrão', memberCount: 1, role: 'VISITANTE' })
    sheetsMock.mockResolvedValueOnce([sampleSheet])

    renderPage()

    expect(await screen.findByText('Mesa Mágica')).toBeInTheDocument()
    expect(screen.getByText(/Thisgrão/)).toBeInTheDocument()
    expect(await screen.findByLabelText('Gandalf')).toBeInTheDocument()
  })

  it('entra com a ficha selecionada e navega para o lobby', async () => {
    previewMock.mockResolvedValueOnce({ mesaId: 'mesa-1', name: 'Mesa Mágica', ownerName: 'Thisgrão', memberCount: 1, role: 'VISITANTE' })
    sheetsMock.mockResolvedValueOnce([sampleSheet])
    joinMock.mockResolvedValueOnce(mesaLobby.members[1])

    renderPage()

    await userEvent.click(await screen.findByLabelText('Gandalf'))
    await userEvent.click(screen.getByRole('button', { name: /entrar na mesa/i }))

    await waitFor(() =>
      expect(joinMock).toHaveBeenCalledWith('mesa-1', { sheetId: 'sheet-1', code: 'K7X2MQ' }),
    )
    expect(await screen.findByText('lobby da mesa')).toBeInTheDocument()
  })

  it('trata convite inválido', async () => {
    previewMock.mockRejectedValueOnce(new ApiError(404, 'Convite inválido'))
    sheetsMock.mockResolvedValueOnce([])

    renderPage()

    expect(await screen.findByText('Convite inválido')).toBeInTheDocument()
  })

  it('visitante só pode entrar com Personagem (NPC escondido)', async () => {
    previewMock.mockResolvedValueOnce({ mesaId: 'mesa-1', name: 'Mesa', ownerName: 'Mestre', memberCount: 0, role: 'VISITANTE' })
    sheetsMock.mockResolvedValueOnce([sampleSheet, npcSheet])

    renderPage()

    expect(await screen.findByLabelText('Gandalf')).toBeInTheDocument()
    expect(screen.queryByText('Tharivol')).not.toBeInTheDocument()
  })

  it('mestre pode entrar com NPC', async () => {
    previewMock.mockResolvedValueOnce({ mesaId: 'mesa-1', name: 'Mesa', ownerName: 'Mestre', memberCount: 0, role: 'MESTRE' })
    sheetsMock.mockResolvedValueOnce([sampleSheet, npcSheet])

    renderPage()

    expect(await screen.findByLabelText('Tharivol')).toBeInTheDocument()
  })
})
