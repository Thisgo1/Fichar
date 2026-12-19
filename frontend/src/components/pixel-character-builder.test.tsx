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
    expect(screen.getByText('Veste Arcana')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Arma' }))
    expect(screen.getByText('Cajado Arcano')).toBeInTheDocument()
    expect(screen.getByText('Espada Longa & Escudo')).toBeInTheDocument()
    expect(screen.getByText('Machado Grande')).toBeInTheDocument()
    expect(screen.getByText('Arco Longo')).toBeInTheDocument()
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
