import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { SheetForm } from '../sheets/sheet-form'
import { dnd5eTemplate, sampleSheet } from '../tests/fixtures'

vi.setConfig({ testTimeout: 15000 })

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

    // Os cards de classe já vêm visíveis por padrão na criação
    const cardGroup = screen.getByRole('group', { name: /Escolher classe por card/i })
    await userEvent.click(within(cardGroup).getByRole('button', { name: 'Mago' }))

    expect(screen.getByLabelText(/^Classe/)).toHaveValue('Mago')
    expect(within(screen.getByTestId('class-visual-feedback')).getByText('1d6')).toBeInTheDocument()

    // Permite alternar para apenas lista e voltar para cards
    await userEvent.click(screen.getByRole('button', { name: /Ocultar cards de classe/i }))
    expect(screen.queryByRole('group', { name: /Escolher classe por card/i })).not.toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: /Escolher classe por cards/i }))
    expect(screen.getByRole('group', { name: /Escolher classe por card/i })).toBeInTheDocument()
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

    // Escolhe Opção B do livro no Mini Deck
    await userEvent.click(within(deck).getByRole('button', { name: /Opção B · Orbe & Besta Leve/i }))
    expect(within(deck).getByText('Besta Leve')).toBeInTheDocument()

    await userEvent.click(within(deck).getByRole('button', { name: /Atribuir Mini Deck completo/i }))

    expect(screen.getByLabelText(/^Nome do personagem/)).toHaveValue('Lyra Arcanis')
    expect(screen.getByLabelText(/^Classe/)).toHaveValue('Mago')
    expect(screen.getByLabelText(/^Subclasse/)).toHaveValue('Evocador')
    expect(screen.getByLabelText(/^Raça/)).toHaveValue('Elfo')
    expect(screen.getAllByRole('status')[0]).toHaveTextContent('Mini Deck de Mago atribuído!')

    await userEvent.click(screen.getByRole('button', { name: /salvar/i }))
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Lyra Arcanis',
        values: expect.objectContaining({
          class: 'Mago',
          subclass: 'Evocador',
          race: 'Elfo',
          intelligence: 16,
          equipment: 'Grimório, Foco Arcano, Besta Leve, 20 Virotes, Adaga, Pacote de Estudioso',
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

  it('permite escolher kit inicial do livro nos equipamentos e trocar/distribuir atributos', async () => {
    const fullTemplate = {
      ...dnd5eTemplate,
      fields: {
        sections: dnd5eTemplate.fields.sections.map((sec) =>
          sec.key === 'abilities'
            ? {
                ...sec,
                fields: [
                  ...sec.fields,
                  { key: 'constitution', label: 'Constituição', type: 'number' as const },
                  { key: 'intelligence', label: 'Inteligência', type: 'number' as const },
                  { key: 'wisdom', label: 'Sabedoria', type: 'number' as const },
                  { key: 'charisma', label: 'Carisma', type: 'number' as const },
                ],
              }
            : sec,
        ).concat({
          key: 'gear',
          label: 'Equipamento',
          fields: [{ key: 'equipment', label: 'Equipamentos', type: 'textarea' as const }],
        }),
      },
    }
    render(<SheetForm template={fullTemplate} onSubmit={vi.fn()} />)

    await userEvent.selectOptions(screen.getByLabelText(/^Classe/), 'Guerreiro')
    const kitsGroup = screen.getByRole('group', { name: /Kits iniciais de Guerreiro/i })
    await userEvent.click(within(kitsGroup).getByRole('button', { name: /Opção B · Ágil & Longo Alcance/i }))
    expect(screen.getByText('Couro Batido')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: /Distribuir p\/ Guerreiro/i }))
    expect(screen.getByLabelText(/^Força/)).toHaveValue(15)
    expect(screen.getByLabelText(/^Constituição/)).toHaveValue(14)

    await userEvent.click(screen.getByRole('button', { name: /Trocar Força com outro atributo/i }))
    await userEvent.click(screen.getByRole('button', { name: /Trocar Inteligência com atributo selecionado/i }))
    expect(screen.getByLabelText(/^Inteligência/)).toHaveValue(15)
  }, 15000)

  it('preenche kit ao selecionar card do Mini Deck, calcula PV/CA pelos livros e seleciona idiomas da lista', async () => {
    const onSubmit = vi.fn()
    const fullTemplate = {
      ...dnd5eTemplate,
      fields: {
        sections: dnd5eTemplate.fields.sections
          .map((sec) =>
            sec.key === 'abilities'
              ? {
                  ...sec,
                  fields: [
                    ...sec.fields,
                    { key: 'constitution', label: 'Constituição', type: 'number' as const },
                  ],
                }
              : sec,
          )
          .concat([
            {
              key: 'defense',
              label: 'Defesa',
              fields: [
                { key: 'hitPointsMax', label: 'Pontos de Vida Máximos', type: 'number' as const },
                { key: 'armorClass', label: 'Classe de Armadura', type: 'number' as const },
              ],
            },
            {
              key: 'gear',
              label: 'Equipamento e Idiomas',
              fields: [
                { key: 'equipment', label: 'Equipamentos', type: 'textarea' as const },
                { key: 'languages', label: 'Idiomas', type: 'textarea' as const },
              ],
            },
          ]),
      },
    }
    render(<SheetForm template={fullTemplate} onSubmit={onSubmit} />)

    // Clicar no card de Paladino no Mini Deck já preenche classe, subclasse, equipamentos e calcula PV/CA
    const deck = screen.getByTestId('class-mini-deck')
    const classButtons = within(deck).getByRole('group', { name: /Selecionar classe do Mini Deck/i })
    await userEvent.click(within(classButtons).getByRole('button', { name: /Paladino/i }))

    expect(screen.getByLabelText(/^Classe\s*\*?$/)).toHaveValue('Paladino')
    expect(screen.getByLabelText(/^Subclasse/)).toHaveValue('Juramento da Devoção')
    expect(screen.getByLabelText(/^Classe de Armadura/)).toHaveValue(18)
    expect(screen.getByText(/Cota de Malha \(16\) \+ Escudo \(\+2\)/)).toBeInTheDocument()

    // Idiomas pela lista dos livros
    await userEvent.click(screen.getByRole('button', { name: 'Comum' }))
    await userEvent.click(screen.getByRole('button', { name: 'Celestial' }))

    await userEvent.selectOptions(screen.getByLabelText(/^Raça/), 'Humano')
    await userEvent.click(screen.getByRole('button', { name: /Distribuir p\/ Paladino/i }))
    await userEvent.type(screen.getByLabelText(/^Nome do personagem/), 'Arthur')
    await userEvent.click(screen.getByRole('button', { name: /salvar/i }))

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: 'Arthur',
        values: expect.objectContaining({
          class: 'Paladino',
          subclass: 'Juramento da Devoção',
          armorClass: 18,
          languages: 'Comum, Celestial',
        }),
      }),
    )
  }, 20000)

  it('exibe espaços de magia da classe, painel de evolução e nível controlado pela mesa', async () => {
    const fullTemplate = {
      ...dnd5eTemplate,
      fields: {
        sections: [
          ...dnd5eTemplate.fields.sections,
          {
            key: 'spells',
            label: 'Magias',
            fields: [{ key: 'spells', label: 'Magias', type: 'textarea' as const }],
          },
        ],
      },
    }
    render(
      <SheetForm
        template={fullTemplate}
        initialName="Elara"
        initialValues={{ class: 'Mago', level: 4 }}
        mesaNivel={{ mesaId: 'mesa-1', mesaName: 'Dragon Heist', nivel: 4 }}
        onSubmit={vi.fn()}
      />,
    )

    const levelPanel = screen.getByTestId('level-progression-panel')
    expect(within(levelPanel).getByText(/Mesa Dragon Heist · Nível 4/i)).toBeInTheDocument()
    expect(within(levelPanel).getByText(/1× ASI \/ Talento \(\+2 pts\)/i)).toBeInTheDocument()

    const slotsBox = screen.getByTestId('class-spell-slots')
    expect(within(slotsBox).getByText(/Espaços \(Mago Nv 4\)/i)).toBeInTheDocument()
    expect(within(slotsBox).getByText('4')).toBeInTheDocument()
    expect(within(slotsBox).getByText('3')).toBeInTheDocument()
  })

  it('exibe cards explicando as maestrias de arma e permite abrir o guia das 8 maestrias', async () => {
    const fullTemplate = {
      ...dnd5eTemplate,
      fields: {
        sections: [
          ...dnd5eTemplate.fields.sections,
          {
            key: 'gear',
            label: 'Equipamento',
            fields: [{ key: 'weaponMastery', label: 'Maestrias de Arma', type: 'textarea' as const }],
          },
        ],
      },
    }
    render(
      <SheetForm
        template={fullTemplate}
        initialName="Kaelen"
        initialValues={{ class: 'Guerreiro', weaponMastery: 'Espada Longa (Drenar)' }}
        onSubmit={vi.fn()}
      />,
    )

    const masteryCards = screen.getByTestId('weapon-mastery-cards')
    expect(within(masteryCards).getByText('Espada Longa (Drenar)')).toBeInTheDocument()
    expect(within(masteryCards).getByText(/Desvantagem na próxima jogada de ataque/i)).toBeInTheDocument()

    // O guia das 8 maestrias já vem visível por padrão
    const guide = screen.getByTestId('weapon-mastery-guide')
    expect(within(guide).getByText('Trespassar')).toBeInTheDocument()
    await userEvent.click(within(guide).getByRole('button', { name: 'Adicionar Trespassar' }))

    expect(
      within(screen.getByTestId('weapon-mastery-cards')).getByRole('heading', { name: 'Trespassar' }),
    ).toBeInTheDocument()
  })

  it('exibe cards por padrão em raça, antecedente, subclasse, talento de origem, magias e equipamentos', async () => {
    const fullTemplate = {
      ...dnd5eTemplate,
      fields: {
        sections: [
          {
            key: 'identity',
            label: 'Identidade',
            fields: [
              { key: 'species', label: 'Espécie', type: 'select' as const, required: true, options: ['Elfo', 'Humano'] },
              { key: 'class', label: 'Classe', type: 'select' as const, required: true, options: ['Guerreiro', 'Mago'] },
              { key: 'subclass', label: 'Subclasse', type: 'select' as const, options: [] },
              { key: 'background', label: 'Origem / Antecedente', type: 'select' as const, options: ['Artesão', 'Acólito'] },
              { key: 'originFeat', label: 'Talento de Origem', type: 'select' as const, options: ['Artifista', 'Sortudo'] },
            ],
          },
          {
            key: 'gear',
            label: 'Equipamentos e Magias',
            fields: [
              { key: 'equipment', label: 'Equipamentos', type: 'textarea' as const },
              { key: 'spells', label: 'Magias', type: 'textarea' as const },
            ],
          },
        ],
      },
    }

    render(<SheetForm template={fullTemplate} onSubmit={vi.fn()} />)

    // Espécie, Classe, Antecedente, Equipamentos e Magias já exibem cards por padrão
    const speciesGroup = screen.getByRole('group', { name: /Escolher espécie por card/i })
    await userEvent.click(within(speciesGroup).getByRole('button', { name: 'Humano' }))
    expect(screen.getByLabelText(/^Espécie/)).toHaveValue('Humano')

    const classGroup = screen.getByRole('group', { name: /Escolher classe por card/i })
    await userEvent.click(within(classGroup).getByRole('button', { name: 'Guerreiro' }))
    expect(screen.getByLabelText(/^Classe/)).toHaveValue('Guerreiro')

    // Subclasse aparece por cards automaticamente após escolher a classe
    const subclassGroup = screen.getByRole('group', { name: /Escolher subclasse de Guerreiro por card/i })
    await userEvent.click(within(subclassGroup).getByRole('button', { name: 'Campeão' }))
    expect(screen.getByLabelText(/^Subclasse/)).toHaveValue('Campeão')

    const bgGroup = screen.getByRole('group', { name: /Escolher antecedente por card/i })
    await userEvent.click(within(bgGroup).getByRole('button', { name: 'Artesão' }))
    expect(screen.getByLabelText(/^Origem \/ Antecedente/)).toHaveValue('Artesão')

    // Como é Humano, Talento de Origem também exibe cards por padrão
    const featGroup = screen.getByRole('group', { name: /Escolher talento de origem por card/i })
    await userEvent.click(within(featGroup).getByRole('button', { name: 'Sortudo' }))
    expect(screen.getByLabelText(/^Talento de Origem/)).toHaveValue('Sortudo')

    // Compêndio de magias e equipamentos por cards
    const spellCatalogGroup = screen.getByRole('group', { name: /Escolher magias do compêndio por card/i })
    expect(spellCatalogGroup).toBeInTheDocument()
    const equipCatalogGroup = screen.getByRole('group', { name: /Escolher equipamentos do compêndio por card/i })
    expect(equipCatalogGroup).toBeInTheDocument()
  })

  it('soma e reverte automaticamente bônus de atributos ao selecionar raça e antecedente', async () => {
    const fullTemplate = {
      ...dnd5eTemplate,
      fields: {
        sections: [
          {
            key: 'identity',
            label: 'Identidade',
            fields: [
              { key: 'species', label: 'Espécie', type: 'select' as const, required: true, options: ['Golias', 'Elfo'] },
              { key: 'class', label: 'Classe', type: 'select' as const, required: true, options: ['Bárbaro'] },
              { key: 'background', label: 'Origem / Antecedente', type: 'select' as const, options: ['Artesão'] },
              { key: 'speed', label: 'Deslocamento', type: 'text' as const },
            ],
          },
          {
            key: 'abilities',
            label: 'Atributos',
            fields: [
              { key: 'strength', label: 'Força', type: 'number' as const },
              { key: 'dexterity', label: 'Destreza', type: 'number' as const },
              { key: 'constitution', label: 'Constituição', type: 'number' as const },
              { key: 'intelligence', label: 'Inteligência', type: 'number' as const },
              { key: 'wisdom', label: 'Sabedoria', type: 'number' as const },
              { key: 'charisma', label: 'Carisma', type: 'number' as const },
            ],
          },
        ],
      },
    }

    render(<SheetForm template={fullTemplate} onSubmit={vi.fn()} />)

    // Aplica Standard Array (15, 14, 13, 12, 10, 8)
    await userEvent.click(screen.getAllByRole('button', { name: /Standard Array/i })[0])
    expect(screen.getByLabelText(/^Força/)).toHaveValue(15)
    expect(screen.getByLabelText(/^Constituição/)).toHaveValue(13)

    // Seleciona Golias (+2 FOR, +1 CON, 10,5m)
    const speciesGroup = screen.getByRole('group', { name: /Escolher espécie por card/i })
    await userEvent.click(within(speciesGroup).getByRole('button', { name: 'Golias' }))
    expect(screen.getByLabelText(/^Força/)).toHaveValue(17)
    expect(screen.getByLabelText(/^Constituição/)).toHaveValue(14)
    expect(screen.getByLabelText(/^Deslocamento/)).toHaveValue('10,5m (35 pés)')

    // Troca para Elfo (+2 DES, +1 SAB) -> reverte Golias e aplica Elfo
    await userEvent.click(within(speciesGroup).getByRole('button', { name: 'Elfo' }))
    expect(screen.getByLabelText(/^Força/)).toHaveValue(15)
    expect(screen.getByLabelText(/^Constituição/)).toHaveValue(13)
    expect(screen.getByLabelText(/^Destreza/)).toHaveValue(16)
    expect(screen.getByLabelText(/^Sabedoria/)).toHaveValue(11)

    // Seleciona Antecedente Artesão (+1 FOR, +1 DES, +1 INT)
    const bgGroup = screen.getByRole('group', { name: /Escolher antecedente por card/i })
    await userEvent.click(within(bgGroup).getByRole('button', { name: 'Artesão' }))
    expect(screen.getByLabelText(/^Força/)).toHaveValue(16)
    expect(screen.getByLabelText(/^Destreza/)).toHaveValue(17)
    expect(screen.getByLabelText(/^Inteligência/)).toHaveValue(13)
  })
})
