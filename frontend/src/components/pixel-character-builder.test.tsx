import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PixelCharacterBuilder } from './pixel-character-builder'

describe('PixelCharacterBuilder', () => {
  it('renders category tabs and switches between categories', async () => {
    const user = userEvent.setup()
    render(<PixelCharacterBuilder />)

    expect(screen.getByRole('button', { name: 'Cabelo' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Roupa' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Aleatório' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Roupa' }))
    expect(screen.getByText('Armadura de Couro')).toBeInTheDocument()
    expect(screen.getByText('Armadura de Placas')).toBeInTheDocument()
    expect(screen.getByText('Brunea de Escamas')).toBeInTheDocument()
    expect(screen.getByText('Veste Arcana')).toBeInTheDocument()
    expect(screen.getByText('Sobretudo de Detetive')).toBeInTheDocument()
    expect(screen.getByText('Terno Miskatonic')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Chapéu' }))
    expect(screen.getByText('Capuz de Patrulheiro')).toBeInTheDocument()
    expect(screen.getByText('Coroa Real')).toBeInTheDocument()
    expect(screen.getByText('Chapéu Fedora')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Arma' }))
    expect(screen.getByText('Cajado Arcano')).toBeInTheDocument()
    expect(screen.getByText('Espada Longa & Escudo')).toBeInTheDocument()
    expect(screen.getByText('Machado Grande')).toBeInTheDocument()
    expect(screen.getByText('Arco Longo')).toBeInTheDocument()
    expect(screen.getByText('Adagas Duplas')).toBeInTheDocument()
    expect(screen.getByText('Pistola (PHB 2024)')).toBeInTheDocument()
    expect(screen.getByText('Revólver .38')).toBeInTheDocument()
    expect(screen.getByText('Tomo & Lanterna')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Fundo' }))
    expect(screen.getByText('Biblioteca Miskatonic')).toBeInTheDocument()
  })

  it('saves preset to localStorage when clicking Salvar', async () => {
    const user = userEvent.setup()
    const setItemSpy = vi.spyOn(Storage.prototype, 'setItem')
    render(<PixelCharacterBuilder />)

    await user.click(screen.getByRole('button', { name: 'Salvar' }))
    expect(setItemSpy).toHaveBeenCalledWith(
      'fichar_pixel_creator_preset_v1',
      expect.stringContaining('"skinColor"'),
    )
    expect(screen.getByText('Salvo!')).toBeInTheDocument()
    setItemSpy.mockRestore()
  })
})
