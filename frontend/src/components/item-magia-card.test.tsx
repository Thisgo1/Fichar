import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ItemMagiaCard } from './item-magia-card'
import { inferRpgIllustration } from '@/data/rpg-card-illustrations'

describe('ItemMagiaCard', () => {
  it('renderiza nome, selo de dano, ilustração e descrição conforme o layout do card', () => {
    const { container } = render(
      <ItemMagiaCard
        kind="ITEM"
        name="Machado de Batalha"
        damage="1d8+3"
        illustration="machado"
        description="Lâmina pesada anã forjada nas montanhas."
      />,
    )

    expect(screen.getByRole('heading', { name: 'Machado de Batalha' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Rolar dano 1d8\+3 de Machado de Batalha/i })).toBeInTheDocument()
    expect(screen.getByText('Dano')).toBeInTheDocument()
    expect(screen.getByText('Descrição')).toBeInTheDocument()
    expect(screen.getByText('Lâmina pesada anã forjada nas montanhas.')).toBeInTheDocument()
    expect(container.querySelector('svg')).not.toBeNull()
  })

  it('rola os dados ao clicar no selo interativo de dano e aciona onRollDamage sem disparar onCardClick', async () => {
    const user = userEvent.setup()
    const onRollDamage = vi.fn()
    const onCardClick = vi.fn()

    render(
      <ItemMagiaCard
        kind="MAGIA"
        name="Bola de Fogo"
        damage="8d6"
        description="Explosão ígnea em esfera de 6 metros."
        onCardClick={onCardClick}
        onRollDamage={onRollDamage}
      />,
    )

    const rollBtn = screen.getByRole('button', { name: /Rolar dano 8d6 de Bola de Fogo/i })
    await user.click(rollBtn)

    expect(onRollDamage).toHaveBeenCalledTimes(1)
    expect(onCardClick).not.toHaveBeenCalled()
    const outcome = onRollDamage.mock.calls[0][0]
    expect(outcome.formula).toBe('8d6')
    expect(outcome.rolls).toHaveLength(8)
    expect(outcome.total).toBeGreaterThanOrEqual(8)
    expect(outcome.total).toBeLessThanOrEqual(48)
    expect(screen.getByRole('status')).toHaveTextContent(String(outcome.total))

    await user.click(screen.getByRole('button', { name: 'Bola de Fogo' }))
    expect(onCardClick).toHaveBeenCalledTimes(1)
  })

  it('usa fallback de círculo, CA ou raridade quando não há fórmula de dados', () => {
    const { rerender } = render(
      <ItemMagiaCard
        kind="MAGIA"
        name="Alarme"
        level={1}
        description="Define um alarme contra intrusão."
      />,
    )
    expect(screen.getByText('1º')).toBeInTheDocument()
    expect(screen.getByText('Círculo')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Rolar/i })).not.toBeInTheDocument()

    rerender(
      <ItemMagiaCard
        kind="ITEM"
        name="Cota de Malha"
        rarity="Raro"
        description="Armadura pesada · CA 16."
      />,
    )
    expect(screen.getByText('16')).toBeInTheDocument()
    expect(screen.getByText('CA')).toBeInTheDocument()
  })

  it('infere a ilustração do catálogo pelo nome, tipo ou escola e respeita seleção explícita', () => {
    expect(inferRpgIllustration({ name: 'Machado Grande', kind: 'ITEM' })).toBe('machado')
    expect(inferRpgIllustration({ name: 'Poção de Cura', kind: 'ITEM' })).toBe('pocao')
    expect(inferRpgIllustration({ name: 'Bola de Fogo', kind: 'MAGIA', typeOrSchool: 'Evocação' })).toBe('fogo')
    expect(inferRpgIllustration({ name: 'Item Misterioso', illustration: 'anel' })).toBe('anel')
  })

  it('abre e fecha o modal rápido com o mínimo de informação do card', async () => {
    const user = userEvent.setup()
    render(
      <ItemMagiaCard
        compact
        kind="ITEM"
        name="Cota de Malha"
        subtitle="Armadura · Comum"
        rarity="Comum"
        description="Armadura Pesada · CA 16 · FOR 13 · Desvantagem em Furtividade."
      />,
    )

    await user.click(screen.getByRole('button', { name: /Ver informações de Cota de Malha/i }))
    const dialog = screen.getByRole('dialog', { name: /Detalhes de Cota de Malha/i })
    expect(dialog).toBeInTheDocument()
    expect(dialog).toHaveTextContent('Armadura · Comum')
    expect(dialog).toHaveTextContent('Armadura Pesada · CA 16 · FOR 13 · Desvantagem em Furtividade.')

    await user.click(screen.getByRole('button', { name: /Fechar detalhes de Cota de Malha/i }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})
