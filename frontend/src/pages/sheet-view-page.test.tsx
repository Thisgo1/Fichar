import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SheetViewPage } from '../pages/sheet-view-page'
import { getSheet, listTemplates } from '../lib/sheets-api'
import { dnd5eTemplate, sampleSheet } from '../tests/fixtures'

vi.mock('../lib/sheets-api', () => ({
  getSheet: vi.fn(),
  listTemplates: vi.fn(),
}))

const getSheetMock = vi.mocked(getSheet)
const templatesMock = vi.mocked(listTemplates)

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/sheets/sheet-1']}>
      <Routes>
        <Route path="/sheets/:id" element={<SheetViewPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('SheetViewPage', () => {
  beforeEach(() => {
    getSheetMock.mockReset()
    templatesMock.mockReset()
    templatesMock.mockResolvedValue([dnd5eTemplate])
  })

  it('renderiza labels e valores da ficha em modo leitura', async () => {
    getSheetMock.mockResolvedValueOnce({ ...sampleSheet, owner: true })
    renderPage()

    expect(await screen.findByText('Gandalf')).toBeInTheDocument()
    expect(screen.getByText('Identidade')).toBeInTheDocument()
    expect(screen.getByText('Raça')).toBeInTheDocument()
    expect(screen.getByText('Maio')).toBeInTheDocument()
    expect(screen.getByText('Nível')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('mostra link de edição para o dono', async () => {
    getSheetMock.mockResolvedValueOnce({ ...sampleSheet, owner: true })
    renderPage()

    const editar = await screen.findByRole('link', { name: /editar/i })
    expect(editar).toHaveAttribute('href', '/sheets/sheet-1/edit')
  })

  it('mostra o kind da ficha como badge', async () => {
    getSheetMock.mockResolvedValueOnce({ ...sampleSheet, owner: false })
    renderPage()

    expect(await screen.findByText('Gandalf')).toBeInTheDocument()
    expect(screen.getByText('Personagem')).toBeInTheDocument()
  })

  it('esconde link de edição para colegas de mesa', async () => {
    getSheetMock.mockResolvedValueOnce({ ...sampleSheet, owner: false })
    renderPage()

    expect(await screen.findByText('Gandalf')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /editar/i })).not.toBeInTheDocument()
  })
})
