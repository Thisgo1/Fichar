import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SheetForm } from '../sheets/sheet-form'
import { dnd5eTemplate, sampleSheet } from '../tests/fixtures'

describe('SheetForm', () => {
  it('renderiza os campos do template agrupados por seção', () => {
    render(<SheetForm template={dnd5eTemplate} onSubmit={vi.fn()} />)

    expect(screen.getByText('Identidade')).toBeInTheDocument()
    expect(screen.getByText('Atributos')).toBeInTheDocument()
    expect(screen.getByLabelText(/^Raça/)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Nível/)).toBeInTheDocument()
    expect(screen.getByLabelText(/^Força/)).toBeInTheDocument()
  })

  it('pré-preenche nome e valores no modo edição', () => {
    render(
      <SheetForm
        template={dnd5eTemplate}
        initialName={sampleSheet.name}
        initialValues={sampleSheet.values}
        onSubmit={vi.fn()}
      />,
    )

    expect(screen.getByLabelText(/^Nome do personagem/)).toHaveValue('Gandalf')
    expect(screen.getByLabelText(/^Raça/)).toHaveValue('Maio')
    expect(screen.getByLabelText(/^Nível/)).toHaveValue(5)
  })

  it('converte campos numéricos e envia payload no submit', async () => {
    const onSubmit = vi.fn()
    render(<SheetForm template={dnd5eTemplate} onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText(/^Nome do personagem/), 'Thorin')
    await userEvent.selectOptions(screen.getByLabelText(/^Raça/), 'Anão')
    await userEvent.selectOptions(screen.getByLabelText(/^Classe/), 'Guerreiro')
    await userEvent.type(screen.getByLabelText(/^Nível/), '3')
    await userEvent.type(screen.getByLabelText(/^Força/), '16')
    await userEvent.type(screen.getByLabelText(/^Destreza/), '12')
    await userEvent.click(screen.getByRole('button', { name: /salvar/i }))

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Thorin',
      values: {
        race: 'Anão',
        class: 'Guerreiro',
        level: 3,
        strength: 16,
        dexterity: 12,
      },
    })
  })

  it('checkbox e checklist: renderiza e envia boolean e array', async () => {
    const onSubmit = vi.fn()
    const template = {
      ...dnd5eTemplate,
      fields: {
        sections: [
          {
            key: 's',
            label: 'Seção',
            fields: [
              { key: 'ritual', label: 'Pode ser Ritual', type: 'checkbox' as const },
              { key: 'components', label: 'Componentes', type: 'checklist' as const, options: ['V', 'S', 'M'] },
            ],
          },
        ],
      },
    }
    render(<SheetForm template={template} onSubmit={onSubmit} />)

    await userEvent.click(screen.getByLabelText('Pode ser Ritual'))
    await userEvent.click(screen.getByLabelText('Componentes: V'))
    await userEvent.click(screen.getByLabelText('Componentes: M'))
    await userEvent.type(screen.getByLabelText(/^Nome do personagem/), 'Detectar Magia')
    await userEvent.click(screen.getByRole('button', { name: /salvar ficha/i }))

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Detectar Magia',
      values: { ritual: true, components: ['V', 'M'] },
    })
  })

  it('checkbox desmarcado envia false e checklist vazio é omitido', async () => {
    const onSubmit = vi.fn()
    const template = {
      ...dnd5eTemplate,
      fields: {
        sections: [
          {
            key: 's',
            label: 'Seção',
            fields: [
              { key: 'ritual', label: 'Pode ser Ritual', type: 'checkbox' as const },
              { key: 'components', label: 'Componentes', type: 'checklist' as const, options: ['V', 'S', 'M'] },
            ],
          },
        ],
      },
    }
    render(<SheetForm template={template} onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText(/^Nome do personagem/), 'X')
    await userEvent.click(screen.getByRole('button', { name: /salvar ficha/i }))

    expect(onSubmit).toHaveBeenCalledWith({ name: 'X', values: { ritual: false } })
  })

  it('renderiza select com opções do template', async () => {
    const onSubmit = vi.fn()
    const templateWithSelect = {
      ...dnd5eTemplate,
      fields: {
        sections: [
          {
            key: 's',
            label: 'Seção',
            fields: [
              {
                key: 'alignment',
                label: 'Alinhamento',
                type: 'select' as const,
                options: ['Neutro', 'Caótico Bom'],
              },
            ],
          },
        ],
      },
    }
    render(<SheetForm template={templateWithSelect} onSubmit={onSubmit} />)

    await userEvent.selectOptions(screen.getByLabelText('Alinhamento'), 'Caótico Bom')
    await userEvent.type(screen.getByLabelText(/^Nome do personagem/), 'X')
    await userEvent.click(screen.getByRole('button', { name: /salvar/i }))

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'X',
      values: { alignment: 'Caótico Bom' },
    })
  })

  it('exige selecionar raça da lista, libera subclasses por classe e exibe detalhes', async () => {
    const onSubmit = vi.fn()
    render(<SheetForm template={dnd5eTemplate} onSubmit={onSubmit} />)

    const raceSelect = screen.getByLabelText(/^Raça/)
    expect(raceSelect.tagName).toBe('SELECT')

    const subclassSelect = screen.getByLabelText(/^Subclasse/)
    expect(subclassSelect).toBeDisabled()

    await userEvent.type(screen.getByLabelText(/^Nome do personagem/), 'Kael')
    await userEvent.selectOptions(raceSelect, 'Elfo')
    expect(screen.getByText(/Ancestral Feérico/)).toBeInTheDocument()

    await userEvent.selectOptions(screen.getByLabelText(/^Classe/), 'Guerreiro')
    expect(subclassSelect).not.toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: /Comparar subclasses/i }))
    const dialog = screen.getByRole('dialog')
    expect(dialog).toBeInTheDocument()
    expect(within(dialog).getByText('Mestre da Batalha')).toBeInTheDocument()

    const escolherBtns = screen.getAllByRole('button', { name: 'Escolher subclasse' })
    await userEvent.click(escolherBtns[0])

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByLabelText(/^Subclasse/)).toHaveValue('Campeão')
    expect(screen.getByText(/Crítico Aprimorado/)).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText(/^Nível/), '3')
    await userEvent.type(screen.getByLabelText(/^Força/), '16')
    await userEvent.type(screen.getByLabelText(/^Destreza/), '14')
    await userEvent.click(screen.getByRole('button', { name: /salvar/i }))

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Kael',
      values: {
        race: 'Elfo',
        class: 'Guerreiro',
        subclass: 'Campeão',
        level: 3,
        strength: 16,
        dexterity: 14,
      },
    })
  })
})
