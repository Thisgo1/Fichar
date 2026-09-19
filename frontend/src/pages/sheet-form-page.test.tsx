import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { SheetFormPage } from '../pages/sheet-form-page'
import { createSheet, listSheets, listTemplates } from '../lib/sheets-api'
import { dnd5eTemplate, sampleSheet, estBlockTemplate } from '../tests/fixtures'

vi.mock('../lib/sheets-api', () => ({
  listTemplates: vi.fn(),
  listSheets: vi.fn(),
  createSheet: vi.fn(),
  getSheet: vi.fn(),
  updateSheet: vi.fn(),
}))

const templatesMock = vi.mocked(listTemplates)
const sheetsMock = vi.mocked(listSheets)
const createMock = vi.mocked(createSheet)

const familiarTemplate = {
  ...estBlockTemplate,
  id: 'tpl-fam',
  name: 'Familiar D&D 5e',
  kind: 'FAMILIAR' as const,
}

function renderNew() {
  return render(
    <MemoryRouter initialEntries={['/sheets/new']}>
      <Routes>
        <Route path="/sheets/new" element={<SheetFormPage />} />
        <Route path="/sheets" element={<p>lista de fichas</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  templatesMock.mockReset()
  sheetsMock.mockReset()
  createMock.mockReset()
})

describe('SheetFormPage catálogo', () => {
  it('mostra o catálogo quando há mais de um template', async () => {
    templatesMock.mockResolvedValue([dnd5eTemplate, estBlockTemplate])
    renderNew()

    expect(await screen.findByText('Ficha D&D 5e')).toBeInTheDocument()
    expect(screen.getByText('Monstro D&D 5e')).toBeInTheDocument()
    expect(screen.getByText('Personagem')).toBeInTheDocument()
    expect(screen.getByText('Monstro')).toBeInTheDocument()
  })

  it('seleciona template e abre o formulário', async () => {
    templatesMock.mockResolvedValue([dnd5eTemplate, estBlockTemplate])
    renderNew()

    await userEvent.click(await screen.findByText('Monstro D&D 5e'))

    expect(await screen.findByLabelText('Classe de Armadura')).toBeInTheDocument()
  })
})

describe('SheetFormPage familiar', () => {
  it('pede o Personagem pai antes do formulário', async () => {
    templatesMock.mockResolvedValue([familiarTemplate])
    sheetsMock.mockResolvedValue([sampleSheet])
    renderNew()

    await userEvent.click(await screen.findByText('Familiar D&D 5e'))

    expect(await screen.findByLabelText(/personagem dono/i)).toBeInTheDocument()
    expect(screen.getByText('Gandalf')).toBeInTheDocument()
    // listSheets foi chamado filtrando PERSONAGEM
    expect(sheetsMock).toHaveBeenCalledWith('PERSONAGEM')
  })

  it('cria familiar com parentId do personagem escolhido', async () => {
    templatesMock.mockResolvedValue([familiarTemplate])
    sheetsMock.mockResolvedValue([sampleSheet])
    createMock.mockResolvedValue({ ...sampleSheet, kind: 'FAMILIAR' })
    renderNew()

    await userEvent.click(await screen.findByText('Familiar D&D 5e'))
    await userEvent.selectOptions(await screen.findByLabelText(/personagem dono/i), 'sheet-1')
    await userEvent.type(screen.getByLabelText('Nome do personagem'), 'Imp')
    await userEvent.click(screen.getByRole('button', { name: /salvar ficha/i }))

    await waitFor(() =>
      expect(createMock).toHaveBeenCalledWith(
        expect.objectContaining({ templateId: 'tpl-fam', name: 'Imp', parentId: 'sheet-1' }),
      ),
    )
  })

  it('bloqueia salvar sem personagem pai', async () => {
    templatesMock.mockResolvedValue([familiarTemplate])
    sheetsMock.mockResolvedValue([sampleSheet])
    renderNew()

    await userEvent.click(await screen.findByText('Familiar D&D 5e'))
    await userEvent.type(screen.getByLabelText('Nome do personagem'), 'Imp')
    await userEvent.click(screen.getByRole('button', { name: /salvar ficha/i }))

    expect(createMock).not.toHaveBeenCalled()
    expect(await screen.findByText(/escolha o personagem dono/i)).toBeInTheDocument()
  })
})
