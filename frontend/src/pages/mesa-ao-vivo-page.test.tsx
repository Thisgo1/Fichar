import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MesaAoVivoPage } from './mesa-ao-vivo-page'
import {
  addMonstro,
  aplicarDanoCura,
  aplicarDescanso,
  getMesaAoVivo,
  rolarIniciativa,
} from '../lib/mesa-ao-vivo-api'
import type { MesaAoVivoDto } from '../mesas/types'

vi.mock('../lib/mesa-ao-vivo-api', () => ({
  getMesaAoVivo: vi.fn(),
  aplicarDanoCura: vi.fn(),
  toggleCondicao: vi.fn(),
  cycleDeathSave: vi.fn(),
  addMonstro: vi.fn(),
  toggleMonstroPosicionado: vi.fn(),
  removeMonstro: vi.fn(),
  rolarIniciativa: vi.fn(),
  editarIniciativa: vi.fn(),
  proximoTurno: vi.fn(),
  encerrarIniciativa: vi.fn(),
  aplicarDescanso: vi.fn(),
}))

const getMock = vi.mocked(getMesaAoVivo)
const danoMock = vi.mocked(aplicarDanoCura)
const rolarMock = vi.mocked(rolarIniciativa)
const addMonstroMock = vi.mocked(addMonstro)
const descansoMock = vi.mocked(aplicarDescanso)

function baseMesa(overrides: Partial<MesaAoVivoDto> = {}): MesaAoVivoDto {
  return {
    id: 'mesa-1',
    name: 'Mina de Phandelver',
    role: 'MESTRE',
    combateAtivo: false,
    rodada: 1,
    turnoAtual: 0,
    membros: [
      {
        id: 'mem-1',
        userId: 'u-1',
        userName: 'Jogador 1',
        role: 'JOGADOR',
        sheetId: 's-1',
        nome: 'Thorin',
        hpMax: 28,
        hpAtual: 28,
        hpTemp: 0,
        ca: 17,
        dex: 14,
        condicoes: [],
        deathSaves: { sucessos: 0, falhas: 0 },
        familiares: [
          {
            id: 'fam-1',
            tipo: 'FAMILIAR',
            membroId: 'mem-1',
            sheetId: 's-fam',
            nome: 'Imp',
            iniciativa: 0,
            hpMax: 7,
            hpAtual: 7,
            hpTemp: 0,
            ca: 13,
            dex: 15,
            condicoes: [],
            posicionado: true,
            ordem: 0,
          },
        ],
      },
    ],
    monstros: [],
    iniciativa: [],
    eventos: [],
    ...overrides,
  }
}

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/mesas/mesa-1/ao-vivo']}>
      <Routes>
        <Route path="/mesas/:id/ao-vivo" element={<MesaAoVivoPage />} />
        <Route path="/mesas/:id" element={<p>lobby</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('MesaAoVivoPage', () => {
  beforeEach(() => {
    getMock.mockReset()
    danoMock.mockReset()
    rolarMock.mockReset()
    addMonstroMock.mockReset()
    descansoMock.mockReset()
  })

  it('renderiza participantes, familiar e aplica dano rápido pelo Mestre', async () => {
    const user = userEvent.setup()
    getMock.mockResolvedValueOnce(baseMesa())
    danoMock.mockResolvedValueOnce(
      baseMesa({
        membros: [{ ...baseMesa().membros[0], hpAtual: 23 }],
      }),
    )

    renderPage()

    expect(await screen.findByText('Mina de Phandelver — Ao Vivo')).toBeInTheDocument()
    expect(screen.getAllByText('Thorin').length).toBeGreaterThan(0)
    expect(screen.getByText('28/28 PV')).toBeInTheDocument()
    expect(screen.getAllByText(/Imp/).length).toBeGreaterThan(0)

    const botoesMenos5 = screen.getAllByRole('button', { name: '−5' })
    await user.click(botoesMenos5[0])

    await waitFor(() =>
      expect(danoMock).toHaveBeenCalledWith('mesa-1', {
        alvoTipo: 'MEMBRO',
        alvoId: 'mem-1',
        tipo: 'dano',
        valor: 5,
        ator: 'Mestre',
      }),
    )
    expect(await screen.findByText('23/28 PV')).toBeInTheDocument()
  })

  it('rola iniciativa e exibe ordem de combate', async () => {
    const user = userEvent.setup()
    getMock.mockResolvedValueOnce(baseMesa())
    rolarMock.mockResolvedValueOnce(
      baseMesa({
        combateAtivo: true,
        rodada: 1,
        turnoAtual: 0,
        iniciativa: [
          {
            id: 'c-1',
            tipo: 'MEMBRO',
            membroId: 'mem-1',
            sheetId: 's-1',
            nome: 'Thorin',
            iniciativa: 18,
            hpMax: 28,
            hpAtual: 28,
            hpTemp: 0,
            ca: 17,
            dex: 14,
            condicoes: [],
            posicionado: true,
            ordem: 0,
          },
        ],
      }),
    )

    renderPage()
    await screen.findAllByText('Thorin')
    await user.click(screen.getByRole('button', { name: 'Rolar iniciativa' }))

    await waitFor(() => expect(rolarMock).toHaveBeenCalledWith('mesa-1'))
    expect(await screen.findByText(/Rodada 1 · Vez de: Thorin/)).toBeInTheDocument()
  })

  it('oculta controles do Mestre e HP exato de monstros na visão do Jogador', async () => {
    getMock.mockResolvedValueOnce(
      baseMesa({
        role: 'JOGADOR',
        combateAtivo: true,
        iniciativa: [
          {
            id: 'mon-1',
            tipo: 'MONSTRO',
            membroId: null,
            sheetId: null,
            nome: 'Ogro',
            iniciativa: 12,
            hpMax: 59,
            hpAtual: 30,
            hpTemp: 0,
            ca: 11,
            dex: 8,
            condicoes: [],
            posicionado: true,
            ordem: 0,
          },
        ],
      }),
    )

    renderPage()
    expect(await screen.findByText('Mina de Phandelver — Ao Vivo')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Rolar iniciativa' })).not.toBeInTheDocument()
    expect(screen.queryByText('Bestiário do Mestre')).not.toBeInTheDocument()
    expect(screen.getByText('Ferido')).toBeInTheDocument()
    expect(screen.queryByText('30/59 PV')).not.toBeInTheDocument()
  })
})
