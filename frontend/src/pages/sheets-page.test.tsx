import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { SheetsPage } from '../pages/sheets-page'
import { listSheets } from '../lib/sheets-api'
import { sampleSheet } from '../tests/fixtures'
import type { SheetDto } from '../sheets/types'

vi.mock('../lib/sheets-api', () => ({
  listSheets: vi.fn(),
  deleteSheet: vi.fn(),
}))

const listMock = vi.mocked(listSheets)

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
})
