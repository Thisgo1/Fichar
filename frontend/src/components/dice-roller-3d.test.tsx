import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { DiceRoller3D } from './dice-roller-3d'

describe('DiceRoller3D', () => {
  it('renderiza botões de dados (d4 a d20) e rola d20 exibindo resultado', async () => {
    const user = userEvent.setup()
    render(<DiceRoller3D />)

    expect(screen.getByLabelText('Bandeja de dados 3D')).toBeInTheDocument()
    for (const sides of [4, 6, 8, 10, 12, 20, 100]) {
      expect(screen.getByRole('button', { name: `d${sides}` })).toBeInTheDocument()
    }

    await user.click(screen.getByRole('button', { name: 'd20' }))

    const result = await screen.findByTestId('dice-result')
    expect(result.textContent).toMatch(/^d20 → \d+$/)

    await user.click(screen.getByRole('button', { name: 'd100' }))
    const result100 = await screen.findByTestId('dice-result')
    expect(result100.textContent).toMatch(/^d100 → \d+$/)
  })
})
