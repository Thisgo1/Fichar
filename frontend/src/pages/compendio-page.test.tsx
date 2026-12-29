import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { CompendioPage } from './compendio-page'

describe('CompendioPage', () => {
  it('abre o diálogo de detalhes ao clicar em um monstro extraído do Manual dos Monstros e fecha ao clicar em Fechar', async () => {
    const user = userEvent.setup()
    render(<CompendioPage />)

    await user.click(screen.getByText('Aarakocra').closest('button')!)

    const dialog = screen.getByRole('dialog', { hidden: true })
    expect(dialog).toHaveAttribute('open')
    expect(within(dialog).getByRole('heading', { level: 1, name: 'Aarakocra' })).toBeInTheDocument()
    expect(within(dialog).getByText(/Ataque de Mergulho/i)).toBeInTheDocument()
    expect(within(dialog).getByText(/6 m, voo 15 m/i)).toBeInTheDocument()

    await user.click(within(dialog).getByRole('button', { name: 'Fechar detalhes' }))
    expect(dialog).not.toHaveAttribute('open')
  }, 15000)

  it('abre detalhes completos de uma magia extraída do PHB 2024 ao clicar', async () => {
    const user = userEvent.setup()
    render(<CompendioPage />)

    await user.click(screen.getByRole('button', { name: /Magias/i }))
    await user.click(screen.getByText('Acudir os Moribundos').closest('button')!)

    const dialog = screen.getByRole('dialog', { hidden: true })
    expect(dialog).toHaveAttribute('open')
    expect(within(dialog).getByRole('heading', { level: 1, name: 'Acudir os Moribundos' })).toBeInTheDocument()
    expect(within(dialog).getByText(/A criatura fica Estável/i)).toBeInTheDocument()
  }, 15000)

  it('abre detalhes de uma condição ao clicar', async () => {
    const user = userEvent.setup()
    render(<CompendioPage />)

    await user.click(screen.getByRole('button', { name: /Condições/i }))
    await user.click(screen.getByRole('button', { name: /Agarrado/i }))

    const dialog = screen.getByRole('dialog', { hidden: true })
    expect(dialog).toHaveAttribute('open')
    expect(within(dialog).getByText(/Seu deslocamento torna-se 0/i)).toBeInTheDocument()
  })

  it('abre detalhes de perícia de Chamado de Cthulhu 7e com frações 1/2 e 1/5', async () => {
    const user = userEvent.setup()
    render(<CompendioPage />)

    await user.click(screen.getByRole('button', { name: /Chamado de Cthulhu 7e/i }))
    await user.click(screen.getByRole('button', { name: /^Perícias \(/i }))
    await user.click(screen.getByRole('button', { name: /Arcos \(15%\)/i }))

    const dialog = screen.getByRole('dialog', { hidden: true })
    expect(dialog).toHaveAttribute('open')
    expect(within(dialog).getByText('7%')).toBeInTheDocument()
    expect(within(dialog).getByText('3%')).toBeInTheDocument()
  })

  it('exibe cards de Raças, Classes, Subclasses e Habilidades com detalhes no modal', async () => {
    const user = userEvent.setup()
    render(<CompendioPage />)

    await user.click(screen.getByRole('button', { name: /^Raças \(/i }))
    await user.click(screen.getByRole('button', { name: 'Elfo' }))

    let dialog = screen.getByRole('dialog', { hidden: true })
    expect(dialog).toHaveAttribute('open')
    expect(within(dialog).getByText(/Ancestral Feérico/i)).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Fechar detalhes' }))

    await user.click(screen.getByRole('button', { name: /Classes & Subclasses/i }))
    await user.click(screen.getByRole('button', { name: 'Guerreiro' }))

    dialog = screen.getByRole('dialog', { hidden: true })
    expect(dialog).toHaveAttribute('open')
    expect(within(dialog).getByText('Surto de Ação')).toBeInTheDocument()
    await user.click(within(dialog).getByRole('button', { name: 'Fechar detalhes' }))

    await user.click(screen.getByRole('button', { name: /^Habilidades \(/i }))
    await user.click(screen.getByRole('button', { name: 'Fúria' }))
    dialog = screen.getByRole('dialog', { hidden: true })
    expect(dialog).toHaveAttribute('open')
    expect(within(dialog).getByText('Classe: Bárbaro')).toBeInTheDocument()
  }, 15000)
})
