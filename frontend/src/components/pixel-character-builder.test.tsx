import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { PixelCharacterBuilder } from './pixel-character-builder'

describe('PixelCharacterBuilder', () => {
  it('filters D&D and Call of Cthulhu items by system', async () => {
    const user = userEvent.setup()
    render(<PixelCharacterBuilder />)

    // Default system is D&D 5e / 5.5 — Species & Body Shapes
    await user.click(screen.getByRole('button', { name: 'Espécie / Corpo' }))
    expect(screen.getByText('Esguio')).toBeInTheDocument()
    expect(screen.getByText('Robusto')).toBeInTheDocument()
    expect(screen.getByText('Atlético / Largo')).toBeInTheDocument()
    expect(screen.getByText('Alto / Colossal')).toBeInTheDocument()
    expect(screen.getByText('Pequeno')).toBeInTheDocument()
    expect(screen.getByText('Miúdo / Fada')).toBeInTheDocument()
    expect(screen.getByText('Tiferino')).toBeInTheDocument()
    expect(screen.getByText('Draconato')).toBeInTheDocument()
    expect(screen.getByText('Aasimar')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cabelo' }))
    expect(screen.getByText('Chanel / Bob')).toBeInTheDocument()
    expect(screen.getByText('Cacheado / Afro')).toBeInTheDocument()
    expect(screen.getByText('Rabo de Cavalo')).toBeInTheDocument()
    expect(screen.getByText('Tranças')).toBeInTheDocument()
    expect(screen.getByText('Moicano')).toBeInTheDocument()
    expect(screen.getByText('Penteado 1920s')).toBeInTheDocument()
    expect(screen.getByText('Undercut')).toBeInTheDocument()
    expect(screen.getByText('Longo com Franja')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Rosto' }))
    expect(screen.getByText('Sorridente')).toBeInTheDocument()
    expect(screen.getByText('Assustado')).toBeInTheDocument()
    expect(screen.getByText('Olhos Arcanos')).toBeInTheDocument()
    expect(screen.getByText('Óculos Redondos')).toBeInTheDocument()
    expect(screen.getByText('Máscara de Ladino')).toBeInTheDocument()
    expect(screen.getByText('Cicatriz de Batalha')).toBeInTheDocument()
    expect(screen.getByText('Bigode Clássico')).toBeInTheDocument()
    expect(screen.getByText('Barba Curta')).toBeInTheDocument()
    expect(screen.getByText('Barba de Mago')).toBeInTheDocument()
    expect(screen.getByText('Costeletas 1920s')).toBeInTheDocument()
    expect(screen.queryByText('Monóculo 1920s')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Capa' }))
    expect(screen.getByText('Capa Vermelha')).toBeInTheDocument()
    expect(screen.getByText('Mochila de Aventureiro')).toBeInTheDocument()
    expect(screen.getByText('Manto Élfico')).toBeInTheDocument()
    expect(screen.getByText('Aljava de Flechas')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Roupa' }))
    expect(screen.getByText('Camisa de Botão & Calça')).toBeInTheDocument()
    expect(screen.getByText('Traje de Fazendeiro')).toBeInTheDocument()
    expect(screen.getByText('Camisa Simples & Calça')).toBeInTheDocument()
    expect(screen.getByText('Armadura de Couro')).toBeInTheDocument()
    expect(screen.getByText('Armadura de Placas')).toBeInTheDocument()
    expect(screen.getByText('Armadura de Paladino')).toBeInTheDocument()
    expect(screen.getByText('Traje de Bárbaro')).toBeInTheDocument()
    expect(screen.getByText('Traje de Bardo')).toBeInTheDocument()
    expect(screen.getByText('Manto de Druida')).toBeInTheDocument()
    expect(screen.getByText('Quimono de Monge')).toBeInTheDocument()
    expect(screen.getByText('Túnica de Patrulheiro')).toBeInTheDocument()
    expect(screen.getByText('Manto de Bruxo')).toBeInTheDocument()
    expect(screen.queryByText('Sobretudo de Detetive')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Arma' }))
    expect(screen.getByText('Besta Pesada')).toBeInTheDocument()
    expect(screen.getByText('Mosquete')).toBeInTheDocument()
    expect(screen.getByText('Alabarda')).toBeInTheDocument()
    expect(screen.getByText('Katana (CC0)')).toBeInTheDocument()
    expect(screen.getByText('Lança Longa (CC0)')).toBeInTheDocument()
    expect(screen.getByText('Espada Solar (CC0)')).toBeInTheDocument()

    // Switch to Call of Cthulhu 7e
    await user.click(screen.getByRole('button', { name: 'Chamado de Cthulhu 7e' }))
    await user.click(screen.getByRole('button', { name: 'Roupa' }))
    expect(screen.getByText('Camisa de Botão & Calça')).toBeInTheDocument()
    expect(screen.getByText('Traje de Fazendeiro')).toBeInTheDocument()
    expect(screen.getByText('Camisa Simples & Calça')).toBeInTheDocument()
    expect(screen.getByText('Sobretudo de Detetive')).toBeInTheDocument()
    expect(screen.getByText('Terno Miskatonic')).toBeInTheDocument()
    expect(screen.getByText('Traje Investigadora 1920s')).toBeInTheDocument()
    expect(screen.getByText('Jaleco de Médico')).toBeInTheDocument()
    expect(screen.getByText('Uniforme Policial 1920s')).toBeInTheDocument()
    expect(screen.queryByText('Armadura de Placas')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Rosto' }))
    expect(screen.getByText('Monóculo 1920s')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Chapéu' }))
    expect(screen.getByText('Chapéu Fedora')).toBeInTheDocument()
    expect(screen.getByText('Boina 1920s')).toBeInTheDocument()
    expect(screen.queryByText('Chapéu de Mago')).not.toBeInTheDocument()
    expect(screen.queryByText('Chapéu de Bruxa')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Arma' }))
    expect(screen.getByText('Revólver .38')).toBeInTheDocument()
    expect(screen.getByText('Tomo & Lanterna')).toBeInTheDocument()
    expect(screen.getByText('Espingarda Cal. 12')).toBeInTheDocument()
    expect(screen.getByText('Câmera Vintage')).toBeInTheDocument()
    expect(screen.getByText('Lupa de Investigador')).toBeInTheDocument()
    expect(screen.queryByText('Machado Grande')).not.toBeInTheDocument()
    expect(screen.queryByText('Besta Pesada')).not.toBeInTheDocument()
    expect(screen.queryByText('Mosquete')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Fundo' }))
    expect(screen.getByText('Biblioteca Miskatonic')).toBeInTheDocument()
    expect(screen.getByText('Beco de Arkham')).toBeInTheDocument()
    expect(screen.getByText('Mansão Vitoriana')).toBeInTheDocument()
    expect(screen.queryByText('Taverna')).not.toBeInTheDocument()
  })

  it('locks system when system prop is provided', async () => {
    const user = userEvent.setup()
    render(<PixelCharacterBuilder system="coc" />)

    expect(screen.queryByText('Sistema:')).not.toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Roupa' }))
    expect(screen.getByText('Sobretudo de Detetive')).toBeInTheDocument()
    expect(screen.queryByText('Armadura de Couro')).not.toBeInTheDocument()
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

  it('switches to Cartoon Kenney (CC0) style and shows its custom tabs', async () => {
    const user = userEvent.setup()
    render(<PixelCharacterBuilder />)

    await user.click(screen.getByRole('button', { name: 'Cartoon Kenney (CC0)' }))
    expect(screen.getByText('Topete Clássico')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Camisa' }))
    expect(screen.getByText('Camisa Azul')).toBeInTheDocument()
    expect(screen.getByText('Moletom Vermelho')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Calça' }))
    expect(screen.getByText('Jeans Azul')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Sapato' }))
    expect(screen.getByText('Sapato Preto')).toBeInTheDocument()
  })
})
