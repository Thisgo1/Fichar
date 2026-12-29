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

  it('define Talento de Origem automaticamente pelo Antecedente segundo o livro 2024', async () => {
    const onSubmit = vi.fn()
    const dnd55Template = {
      ...dnd5eTemplate,
      id: 'tpl-55',
      name: 'Ficha D&D 5.5 (2024)',
      system: 'D&D 5.5 (2024)',
      fields: {
        sections: [
          {
            key: 'identity',
            label: 'Identidade',
            fields: [
              { key: 'species', label: 'Espécie', type: 'select' as const, required: true, options: ['Elfo', 'Humano'] },
              { key: 'class', label: 'Classe', type: 'select' as const, required: true, options: ['Guerreiro', 'Mago'] },
              { key: 'level', label: 'Nível', type: 'number' as const, required: true, min: 1, max: 20 },
              { key: 'background', label: 'Origem / Antecedente', type: 'select' as const, options: ['Artesão', 'Fazendeiro'] },
              { key: 'originFeat', label: 'Talento de Origem', type: 'select' as const, options: ['Artifista', 'Vigoroso', 'Sortudo'] },
            ],
          },
          dnd5eTemplate.fields.sections[1],
        ],
      },
    }

    render(<SheetForm template={dnd55Template} onSubmit={onSubmit} />)

    await userEvent.type(screen.getByLabelText(/^Nome do personagem/), 'Bram')
    await userEvent.selectOptions(screen.getByLabelText(/^Espécie/), 'Elfo')
    await userEvent.selectOptions(screen.getByLabelText(/^Classe/), 'Guerreiro')
    await userEvent.selectOptions(screen.getByLabelText(/^Origem \/ Antecedente/), 'Artesão')

    const originFeatSelect = screen.getByLabelText(/^Talento de Origem/)
    expect(originFeatSelect).toHaveValue('Artifista')
    expect(originFeatSelect).toBeDisabled()
    expect(screen.getByText(/20% de desconto/)).toBeInTheDocument()

    // Humano (Versátil) libera escolha adicional
    await userEvent.selectOptions(screen.getByLabelText(/^Espécie/), 'Humano')
    expect(originFeatSelect).not.toBeDisabled()
    await userEvent.selectOptions(originFeatSelect, 'Sortudo')

    await userEvent.type(screen.getByLabelText(/^Nível/), '1')
    await userEvent.type(screen.getByLabelText(/^Força/), '15')
    await userEvent.type(screen.getByLabelText(/^Destreza/), '12')
    await userEvent.click(screen.getByRole('button', { name: /salvar/i }))

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'Bram',
      values: {
        species: 'Humano',
        class: 'Guerreiro',
        level: 1,
        background: 'Artesão',
        originFeat: 'Sortudo',
        strength: 15,
        dexterity: 12,
      },
    })
  })

  it('exibe retorno visual com card e habilidades ao escolher uma classe', async () => {
    render(<SheetForm template={dnd5eTemplate} onSubmit={vi.fn()} />)

    expect(screen.queryByTestId('class-visual-feedback')).not.toBeInTheDocument()

    await userEvent.selectOptions(screen.getByLabelText(/^Classe/), 'Guerreiro')

    const feedback = screen.getByTestId('class-visual-feedback')
    expect(feedback).toBeInTheDocument()
    expect(within(feedback).getByText('1d10')).toBeInTheDocument()
    expect(within(feedback).getByText('Retomar o Fôlego:')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Escolher por cards/i }))
    const cardGroup = screen.getByRole('group', { name: /Escolher classe por card/i })
    await userEvent.click(within(cardGroup).getByRole('button', { name: 'Mago' }))

    expect(screen.getByLabelText(/^Classe/)).toHaveValue('Mago')
    expect(within(screen.getByTestId('class-visual-feedback')).getByText('1d6')).toBeInTheDocument()
  })

  it('permite visualizar o Mini Deck da classe e atribuir tudo junto na ficha', async () => {
    const onSubmit = vi.fn()
    const fullTemplate = {
      ...dnd5eTemplate,
      fields: {
        sections: [
          ...dnd5eTemplate.fields.sections,
          {
            key: 'gear',
            label: 'Equipamento',
            fields: [
              { key: 'intelligence', label: 'Inteligência', type: 'number' as const },
              { key: 'equipment', label: 'Equipamentos', type: 'textarea' as const },
              { key: 'spells', label: 'Magias', type: 'textarea' as const },
            ],
          },
        ],
      },
    }
    render(<SheetForm template={fullTemplate} onSubmit={onSubmit} />)

    const deck = screen.getByTestId('class-mini-deck')
    const classButtons = within(deck).getByRole('group', { name: /Selecionar classe do Mini Deck/i })
    await userEvent.click(within(classButtons).getByRole('button', { name: /Mago/i }))

    expect(within(deck).getByText('Mini Deck · Mago')).toBeInTheDocument()
    expect(within(deck).getByText('Evocador')).toBeInTheDocument()
    expect(within(deck).getByText('Grimório')).toBeInTheDocument()
    expect(within(deck).getByText('Mísseis Mágicos')).toBeInTheDocument()

    await userEvent.click(within(deck).getByRole('button', { name: /Atribuir Mini Deck completo/i }))

    expect(screen.getByLabelText(/^Nome do personagem/)).toHaveValue('Lyra Arcanis')
    expect(screen.getByLabelText(/^Classe/)).toHaveValue('Mago')
    expect(screen.getByLabelText(/^Subclasse/)).toHaveValue('Evocador')
    expect(screen.getByLabelText(/^Raça/)).toHaveValue('Elfo')
    expect(screen.getByRole('status')).toHaveTextContent('Mini Deck de Mago atribuído!')

    await userEvent.click(screen.getByRole('button', { name: /salvar/i }))
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Lyra Arcanis',
        values: expect.objectContaining({
          class: 'Mago',
          subclass: 'Evocador',
          race: 'Elfo',
          intelligence: 16,
          equipment: 'Grimório, Foco Arcano, Adaga',
          spells: 'Raio de Fogo, Mãos Mágicas, Mísseis Mágicos, Escudo Arcano',
        }),
      }),
    )
  })

  it('atribui só o kit da classe sem sobrescrever nome ou raça já escolhidos', async () => {
    render(<SheetForm template={dnd5eTemplate} onSubmit={vi.fn()} />)

    await userEvent.type(screen.getByLabelText(/^Nome do personagem/), 'Thorin')
    await userEvent.selectOptions(screen.getByLabelText(/^Raça/), 'Anão')

    const deck = screen.getByTestId('class-mini-deck')
    const classButtons = within(deck).getByRole('group', { name: /Selecionar classe do Mini Deck/i })
    await userEvent.click(within(classButtons).getByRole('button', { name: /Bardo/i }))
    await userEvent.click(within(deck).getByRole('button', { name: /Atribuir só kit da classe/i }))

    expect(screen.getByLabelText(/^Nome do personagem/)).toHaveValue('Thorin')
    expect(screen.getByLabelText(/^Raça/)).toHaveValue('Anão')
    expect(screen.getByLabelText(/^Classe/)).toHaveValue('Bardo')
    expect(screen.getByLabelText(/^Subclasse/)).toHaveValue('Colégio da Bravura')
  })
})
