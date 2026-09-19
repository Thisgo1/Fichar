import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it, vi } from 'vitest'
import { SheetsPage } from '../pages/sheets-page'
import { listSheets } from '../lib/sheets-api'
import { sampleSheet } from '../tests/fixtures'

vi.mock('../lib/sheets-api', () => ({
  listSheets: vi.fn(),
}))

const listMock = vi.mocked(listSheets)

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

  it('lista as fichas do usuário', async () => {
    listMock.mockResolvedValueOnce([sampleSheet])
    render(
      <MemoryRouter>
        <SheetsPage />
      </MemoryRouter>,
    )

    await waitFor(() => expect(listMock).toHaveBeenCalled())
    expect(await screen.findByText('Gandalf')).toBeInTheDocument()
    expect(screen.getByText(/Mago/)).toBeInTheDocument()
  })
})
