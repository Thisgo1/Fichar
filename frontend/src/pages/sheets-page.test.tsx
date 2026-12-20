import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { SheetsPage } from '../pages/sheets-page'
import { listSheets, listSheetShares, shareSheet } from '../lib/sheets-api'
import { sampleSheet } from '../tests/fixtures'
import type { SheetDto } from '../sheets/types'

vi.mock('../lib/sheets-api', () => ({
  listSheets: vi.fn(),
  deleteSheet: vi.fn(),
  listSheetShares: vi.fn(),
  shareSheet: vi.fn(),
  removeSheetShare: vi.fn(),
}))

const listMock = vi.mocked(listSheets)
const listSharesMock = vi.mocked(listSheetShares)
const shareMock = vi.mocked(shareSheet)

const ogro: SheetDto = { ...sampleSheet, id: 'sheet-2', kind: 'MONSTRO', name: 'Ogro' }
const espada: SheetDto = { ...sampleSheet, id: 'sheet-3', kind: 'ITEM', name: 'Espada Longa' }

describe('SheetsPage', () => {
  it('mostra estado vazio quando não há fichas', async () => {
    listMock.mockResolvedValueOnce([])
    render(
      <MemoryRouter>
        <SheetsPage />
      </MemoryRouter>,
    )

    expect(await screen.findByText(/nenhuma ficha/i)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /nova ficha/i })).toBeInTheDocument()
  })

  it('lista as fichas do usuário com badges de kind', async () => {
    listMock.mockResolvedValueOnce([sampleSheet, ogro, espada])
    render(
      <MemoryRouter>
        <SheetsPage />
      </MemoryRouter>,
    )

    await waitFor(() => expect(listMock).toHaveBeenCalled())
    expect(await screen.findByText('Gandalf')).toBeInTheDocument()
    expect(screen.getByText('Ogro')).toBeInTheDocument()
    expect(screen.getByText('Personagem')).toBeInTheDocument()
    expect(screen.getByText('Monstro')).toBeInTheDocument()
    expect(screen.getByText('Item')).toBeInTheDocument()
  })

  it('filtra por aba de kind', async () => {
    listMock.mockResolvedValueOnce([sampleSheet, ogro, espada])
    render(
      <MemoryRouter>
        <SheetsPage />
      </MemoryRouter>,
    )

    await screen.findByText('Gandalf')
    await userEvent.click(screen.getByRole('button', { name: /monstros/i }))

    expect(screen.getByText('Ogro')).toBeInTheDocument()
    expect(screen.queryByText('Gandalf')).not.toBeInTheDocument()
    expect(screen.queryByText('Espada Longa')).not.toBeInTheDocument()
  })

  it('exibe selo de ficha compartilhada e permite abrir diálogo para compartilhar ficha própria', async () => {
    const sharedSheet: SheetDto = {
      ...sampleSheet,
      id: 'sheet-shared',
      name: 'Aragorn',
      owner: false,
      canEdit: false,
      sharedByName: 'Mestre',
    }
    listMock.mockResolvedValueOnce([sampleSheet, sharedSheet])
    listSharesMock.mockResolvedValueOnce([])
    shareMock.mockResolvedValueOnce({
      id: 'sh-1',
      sheetId: sampleSheet.id,
      userId: 'u-2',
      userName: 'Jogador',
      userEmail: 'jogador@example.com',
      canEdit: true,
      createdAt: '2026-01-01T00:00:00.000Z',
    })

    render(
      <MemoryRouter>
        <SheetsPage />
      </MemoryRouter>,
    )

    expect(await screen.findByText('Compartilhada por Mestre')).toBeInTheDocument()
    const shareButtons = screen.getAllByRole('button', { name: /compartilhar/i })
    expect(shareButtons).toHaveLength(1)

    await userEvent.click(shareButtons[0])
    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeInTheDocument()

    await userEvent.type(within(dialog).getByLabelText(/e-mail do jogador ou mestre/i), 'jogador@example.com')
    await userEvent.click(within(dialog).getByRole('button', { name: /^compartilhar$/i }))

    expect(await screen.findByText(/ficha compartilhada com jogador/i)).toBeInTheDocument()
  })
})
