import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { MesaAoVivoPage } from './mesa-ao-vivo-page'
import {
  addMembroItem,
  addMembroMagia,
  addMonstro,
  aplicarDanoCura,
  aplicarDescanso,
  atacar,
  createMapa,
  createMapaArea,
  createMapaPing,
  createRecurso,
  editarIniciativa,
  getMesaAoVivo,
  iniciarIniciativaManual,
  rolarIniciativa,
  subscribeMesaAoVivo,
  toggleCondicao,
  updateMapa,
  updateMapaFog,
  updateMembroMagia,
  updateRecurso,
  upsertMapaPosicao,
} from '../lib/mesa-ao-vivo-api'
import type { MesaAoVivoDto } from '../mesas/types'

vi.mock('../lib/mesa-ao-vivo-api', () => ({
  getMesaAoVivo: vi.fn(),
  aplicarDanoCura: vi.fn(),
  toggleCondicao: vi.fn(),
  cycleDeathSave: vi.fn(),
  addMonstro: vi.fn(),
  addMembroItem: vi.fn(),
  updateMembroItem: vi.fn(),
  deleteMembroItem: vi.fn(),
  addMembroMagia: vi.fn(),
  updateMembroMagia: vi.fn(),
  deleteMembroMagia: vi.fn(),
  toggleMonstroPosicionado: vi.fn(),
  removeMonstro: vi.fn(),
  rolarIniciativa: vi.fn(),
  iniciarIniciativaManual: vi.fn(),
  editarIniciativa: vi.fn(),
  proximoTurno: vi.fn(),
  encerrarIniciativa: vi.fn(),
  aplicarDescanso: vi.fn(),
  atacar: vi.fn(),
  createRecurso: vi.fn(),
  updateRecurso: vi.fn(),
  deleteRecurso: vi.fn(),
  createMapa: vi.fn(),
  updateMapa: vi.fn(),
  uploadMapaImagem: vi.fn(),
  ativarMapa: vi.fn(),
  deleteMapa: vi.fn(),
  upsertMapaPosicao: vi.fn(),
  removeMapaPosicao: vi.fn(),
  updateMembroPixelAvatar: vi.fn(),
  updateMapaFog: vi.fn(),
  createMapaPing: vi.fn(),
  createMapaArea: vi.fn(),
  deleteMapaArea: vi.fn(),
  createMapaObjeto: vi.fn(),
  updateMapaObjeto: vi.fn(),
  deleteMapaObjeto: vi.fn(),
  fetchMapaCustomImageUrl: vi.fn(),
  subscribeMesaAoVivo: vi.fn(() => () => {}),
}))

const getMock = vi.mocked(getMesaAoVivo)
const danoMock = vi.mocked(aplicarDanoCura)
const rolarMock = vi.mocked(rolarIniciativa)
const addMonstroMock = vi.mocked(addMonstro)
const descansoMock = vi.mocked(aplicarDescanso)
const atacarMock = vi.mocked(atacar)
const createRecMock = vi.mocked(createRecurso)
const updateRecMock = vi.mocked(updateRecurso)
const subMock = vi.mocked(subscribeMesaAoVivo)
const iniciarManualMock = vi.mocked(iniciarIniciativaManual)
const editarIniMock = vi.mocked(editarIniciativa)
const addItemMock = vi.mocked(addMembroItem)
const addMagiaMock = vi.mocked(addMembroMagia)
const updateMagiaMock = vi.mocked(updateMembroMagia)
const createMapaMock = vi.mocked(createMapa)
const upsertPosicaoMock = vi.mocked(upsertMapaPosicao)
const updateFogMock = vi.mocked(updateMapaFog)
const createPingMock = vi.mocked(createMapaPing)
const createAreaMock = vi.mocked(createMapaArea)
const updateMapaMock = vi.mocked(updateMapa)
const toggleCondicaoMock = vi.mocked(toggleCondicao)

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
        combatenteId: 'comb-1',
        iniciativa: 0,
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
    atacarMock.mockReset()
    createRecMock.mockReset()
    updateRecMock.mockReset()
    iniciarManualMock.mockReset()
    editarIniMock.mockReset()
    addItemMock.mockReset()
    addMagiaMock.mockReset()
    updateMagiaMock.mockReset()
    createMapaMock.mockReset()
    upsertPosicaoMock.mockReset()
    updateFogMock.mockReset()
    createPingMock.mockReset()
    createAreaMock.mockReset()
    updateMapaMock.mockReset()
    toggleCondicaoMock.mockReset()
    subMock.mockReturnValue(() => {})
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
    const ogro = {
      id: 'mon-1',
      tipo: 'MONSTRO' as const,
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
    }
    getMock.mockResolvedValueOnce(
      baseMesa({
        role: 'JOGADOR',
        combateAtivo: true,
        monstros: [ogro],
        iniciativa: [ogro],
      }),
    )

    renderPage()
    expect(await screen.findByText('Mina de Phandelver — Ao Vivo')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Rolar iniciativa' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: '+ Ogro' })).not.toBeInTheDocument()
    expect(screen.getByText('Ferido')).toBeInTheDocument()
    expect(screen.queryByText('30/59 PV')).not.toBeInTheDocument()
  })

  it('exibe recursos, itens/magias e executa rolagem de ataque', async () => {
    const user = userEvent.setup()
    getMock.mockResolvedValueOnce(
      baseMesa({
        membros: [
          {
            ...baseMesa().membros[0],
            recursos: [{ id: 'rec-1', nome: 'Action Surge', atual: 1, max: 1, descanso: 'CURTO' }],
            itens: [{ id: 'it-1', nome: 'Machado Grande', tipo: 'Arma' }],
            magias: [{ id: 'mg-1', nome: 'Escudo', nivel: 1, escola: 'Abjuração' }],
          },
        ],
      }),
    )
    updateRecMock.mockResolvedValueOnce(
      baseMesa({
        membros: [
          {
            ...baseMesa().membros[0],
            recursos: [{ id: 'rec-1', nome: 'Action Surge', atual: 0, max: 1, descanso: 'CURTO' }],
          },
        ],
      }),
    )
    atacarMock.mockResolvedValueOnce(baseMesa())

    renderPage()
    expect(await screen.findByText('Action Surge:')).toBeInTheDocument()
    expect(screen.getByText(/1 itens · 1 magias/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: '−' }))
    await waitFor(() => expect(updateRecMock).toHaveBeenCalledWith('mesa-1', 'rec-1', { delta: -1 }))

    await user.click(screen.getByRole('button', { name: 'Rolar Ataque' }))
    await waitFor(() =>
      expect(atacarMock).toHaveBeenCalledWith('mesa-1', {
        atorNome: 'Thorin',
        alvoTipo: 'MEMBRO',
        alvoId: 'mem-1',
        nomeAtaque: 'Ataque Corpo a Corpo',
        bonusAtaque: 5,
        formulaDano: '1d8+3',
        aplicarDano: true,
      }),
    )
  })

  it('permite digitar iniciativa manualmente antes do combate e iniciar combate', async () => {
    const user = userEvent.setup()
    getMock.mockResolvedValueOnce(baseMesa())
    editarIniMock.mockResolvedValueOnce(
      baseMesa({
        membros: [{ ...baseMesa().membros[0], iniciativa: 19 }],
      }),
    )
    iniciarManualMock.mockResolvedValueOnce(baseMesa({ combateAtivo: true }))

    renderPage()
    const inputIni = await screen.findByLabelText('Iniciativa de Thorin')
    await user.clear(inputIni)
    await user.type(inputIni, '19')
    await user.tab()

    await waitFor(() => expect(editarIniMock).toHaveBeenCalledWith('mesa-1', 'comb-1', 19))

    await user.click(screen.getByRole('button', { name: 'Iniciar combate' }))
    await waitFor(() => expect(iniciarManualMock).toHaveBeenCalledWith('mesa-1'))
  })

  it('gerencia inventário e grimório nas abas do Inspetor', async () => {
    const user = userEvent.setup()
    getMock.mockResolvedValueOnce(baseMesa())
    addItemMock.mockResolvedValueOnce(
      baseMesa({
        membros: [
          {
            ...baseMesa().membros[0],
            inventario: [
              { id: 'it-1', sheetId: null, nome: 'Poção de Cura', tipo: 'Poção', quantidade: 1, equipado: false, sintonizado: false, notas: null },
            ],
          },
        ],
      }),
    )
    addMagiaMock.mockResolvedValueOnce(
      baseMesa({
        membros: [
          {
            ...baseMesa().membros[0],
            grimorio: [
              { id: 'mg-1', sheetId: null, nome: 'Bola de Fogo', nivel: 3, escola: 'Evocação', preparada: true, alcance: null, descricao: null },
            ],
          },
        ],
      }),
    )
    updateMagiaMock.mockResolvedValueOnce(baseMesa())

    renderPage()
    await screen.findByText('Mina de Phandelver — Ao Vivo')

    // Aba Inventário
    await user.click(screen.getByRole('button', { name: /Inventário/ }))
    await user.type(screen.getByPlaceholderText(/Nome do item/), 'Poção de Cura')
    await user.click(screen.getByRole('button', { name: 'Adicionar Item' }))
    await waitFor(() =>
      expect(addItemMock).toHaveBeenCalledWith('mesa-1', {
        membroId: 'mem-1',
        nome: 'Poção de Cura',
        tipo: 'Item',
        quantidade: 1,
      }),
    )
    expect(await screen.findByText('Poção de Cura')).toBeInTheDocument()

    // Aba Grimório
    await user.click(screen.getByRole('button', { name: /Grimório/ }))
    await user.type(screen.getByPlaceholderText(/Nome da magia/), 'Bola de Fogo')
    await user.click(screen.getByRole('button', { name: 'Adicionar Magia' }))
    await waitFor(() =>
      expect(addMagiaMock).toHaveBeenCalledWith('mesa-1', {
        membroId: 'mem-1',
        nome: 'Bola de Fogo',
        nivel: 1,
        escola: 'Evocação',
      }),
    )
    expect(await screen.findByText('Bola de Fogo')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Lançar' }))
    await waitFor(() => expect(updateMagiaMock).toHaveBeenCalledWith('mesa-1', 'mg-1', { lancar: true }))
  })

  it('renderiza token em pixel art quando membro possui pixelAvatar', async () => {
    getMock.mockResolvedValueOnce(
      baseMesa({
        membros: [
          {
            ...baseMesa().membros[0],
            pixelAvatar: {
              species: 'species_elf',
              hair: 'hair_long',
              armor: 'armor_mage',
              expression: 'eyes_smile',
            },
          },
        ],
      }),
    )

    const { container } = renderPage()
    await screen.findByText('Mina de Phandelver — Ao Vivo')
    expect(container.querySelectorAll('canvas').length).toBeGreaterThanOrEqual(1)
  })

  it('permite escolher token pixel art para monstro no Inspetor', async () => {
    const user = userEvent.setup()
    getMock.mockResolvedValueOnce(
      baseMesa({
        monstros: [
          {
            id: 'mon-1',
            tipo: 'MONSTRO',
            membroId: null,
            sheetId: null,
            nome: 'Goblin Batedor',
            iniciativa: 10,
            hpMax: 15,
            hpAtual: 15,
            hpTemp: 0,
            ca: 13,
            dex: 12,
            condicoes: [],
            posicionado: true,
            ordem: 1,
          },
        ],
      }),
    )

    const { container } = renderPage()
    await screen.findByText('Mina de Phandelver — Ao Vivo')
    await user.click(screen.getByText('Goblin Batedor'))
    const select = await screen.findByLabelText('Token Pixel Art do combatente')
    await user.selectOptions(select, 'orc_raider')
    expect(container.querySelectorAll('canvas').length).toBeGreaterThanOrEqual(1)

    await user.selectOptions(select, 'cc0_goblin')
    const imgs = screen.getAllByAltText('Goblin Batedor')
    expect(imgs.some((img) => img.getAttribute('src') === '/pixel-creator/token_0x72_goblin.png')).toBe(true)
  })

  it('permite ao Mestre criar mapa preset rápido na área central e mover peça', async () => {
    const user = userEvent.setup()
    const mesaComMapa = baseMesa({
      currentUserId: 'mestre-1',
      mapas: [
        {
          id: 'mapa-1',
          nome: 'Taverna do Javali',
          presetId: 'preset_tavern',
          hasCustomImage: false,
          larguraCols: 20,
          alturaRows: 15,
          ativo: true,
          updatedAt: '2026-12-29T12:00:00.000Z',
        },
      ],
      mapaAtivo: {
        id: 'mapa-1',
        nome: 'Taverna do Javali',
        presetId: 'preset_tavern',
        hasCustomImage: false,
        larguraCols: 20,
        alturaRows: 15,
        escalaMetros: 1.5,
        gridVisivel: true,
        gridOpacidade: 0.35,
        ativo: true,
        fogAtivo: false,
        fogOcultas: [],
        ultimoPing: null,
        marcadoresArea: [],
        updatedAt: '2026-12-29T12:00:00.000Z',
        posicoes: [{ combatenteId: 'comb-1', col: 3, row: 4, tamanho: 1, visivel: true }],
      },
    })

    getMock.mockResolvedValueOnce(baseMesa())
    createMapaMock.mockResolvedValueOnce(mesaComMapa)
    upsertPosicaoMock.mockResolvedValueOnce({
      ...mesaComMapa,
      mapaAtivo: {
        ...mesaComMapa.mapaAtivo!,
        posicoes: [{ combatenteId: 'comb-1', col: 4, row: 4, tamanho: 1, visivel: true }],
      },
    })

    renderPage()
    await screen.findByText('Nenhum mapa ativo na mesa')

    await user.click(screen.getByRole('button', { name: /Abrir Taverna \(Preset Rápido\)/i }))
    expect(createMapaMock).toHaveBeenCalledWith(
      'mesa-1',
      expect.objectContaining({ presetId: 'preset_tavern', ativar: true }),
    )

    const peca = await screen.findByTestId('mapa-peca-comb-1')
    peca.focus()
    await user.keyboard('{ArrowRight}')

    await waitFor(() => {
      expect(upsertPosicaoMock).toHaveBeenCalledWith('mesa-1', 'mapa-1', 'comb-1', { col: 4, row: 4 })
    })
  })

  it('permite ao Jogador mover apenas o próprio personagem no mapa ativo', async () => {
    const user = userEvent.setup()
    const mesaJogador = baseMesa({
      role: 'JOGADOR',
      currentUserId: 'u-1',
      monstros: [
        {
          id: 'mon-1',
          tipo: 'MONSTRO',
          membroId: null,
          sheetId: null,
          nome: 'Ogro',
          iniciativa: 8,
          hpMax: 59,
          hpAtual: 59,
          hpTemp: 0,
          ca: 11,
          dex: 8,
          condicoes: [],
          posicionado: true,
          ordem: 1,
        },
      ],
      mapaAtivo: {
        id: 'mapa-1',
        nome: 'Cripta Sombria',
        presetId: 'preset_crypt',
        hasCustomImage: false,
        larguraCols: 20,
        alturaRows: 15,
        escalaMetros: 1.5,
        gridVisivel: true,
        gridOpacidade: 0.35,
        ativo: true,
        fogAtivo: false,
        fogOcultas: [],
        ultimoPing: null,
        marcadoresArea: [],
        updatedAt: '2026-12-29T12:00:00.000Z',
        posicoes: [
          { combatenteId: 'comb-1', col: 2, row: 2, tamanho: 1, visivel: true },
          { combatenteId: 'mon-1', col: 8, row: 8, tamanho: 2, visivel: true },
        ],
      },
    })

    getMock.mockResolvedValueOnce(mesaJogador)
    upsertPosicaoMock.mockResolvedValueOnce(mesaJogador)

    renderPage()
    const pecaMonstro = await screen.findByTestId('mapa-peca-mon-1')
    pecaMonstro.focus()
    await user.keyboard('{ArrowLeft}')
    expect(upsertPosicaoMock).not.toHaveBeenCalled()

    const pecaHeroi = screen.getByTestId('mapa-peca-comb-1')
    expect(pecaHeroi.querySelector('canvas')).not.toBeNull()
    pecaHeroi.focus()
    await user.keyboard('{ArrowDown}')
    await waitFor(() => {
      expect(upsertPosicaoMock).toHaveBeenCalledWith('mesa-1', 'mapa-1', 'comb-1', { col: 2, row: 3 })
    })
  })

  it('exibe controles da Fase 2 (Névoa, Ping e Área de Magia) e renderiza camada de névoa/ping', async () => {
    const user = userEvent.setup()
    const mesaFase2 = baseMesa({
      currentUserId: 'mestre-1',
      mapaAtivo: {
        id: 'mapa-1',
        nome: 'Masmorra Escura',
        presetId: 'preset_dungeon',
        hasCustomImage: false,
        larguraCols: 10,
        alturaRows: 10,
        escalaMetros: 1.5,
        gridVisivel: true,
        gridOpacidade: 0.35,
        ativo: true,
        fogAtivo: true,
        fogOcultas: ['0,0', '1,0'],
        ultimoPing: {
          col: 2,
          row: 3,
          autorNome: 'Mestre',
          cor: '#f59e0b',
          timestamp: Date.now(),
        },
        marcadoresArea: [
          {
            id: 'area-1',
            tipo: 'circulo',
            origemCol: 4,
            origemRow: 4,
            alvoCol: 6,
            alvoRow: 4,
            cor: '#f97316',
            autorId: 'mestre-1',
            autorNome: 'Mestre',
          },
        ],
        updatedAt: '2026-12-29T12:00:00.000Z',
        posicoes: [{ combatenteId: 'comb-1', col: 4, row: 4, tamanho: 1, visivel: true }],
      },
    })

    getMock.mockResolvedValueOnce(mesaFase2)
    updateFogMock.mockResolvedValueOnce(mesaFase2)

    renderPage()
    expect(await screen.findByTestId('mapa-fog-layer')).toBeInTheDocument()
    expect(screen.getByTestId('mapa-ping-indicator')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ping' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Área' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cobrir tudo' }))
    expect(updateFogMock).toHaveBeenCalledWith('mesa-1', 'mapa-1', { modo: 'cobrir_tudo' })
  })

  it('exibe objetos de cenário e camada de iluminação dinâmica na Fase 3', async () => {
    const user = userEvent.setup()
    const mesaFase3 = baseMesa({
      currentUserId: 'mestre-1',
      mapaAtivo: {
        id: 'mapa-1',
        nome: 'Cripta Escura',
        presetId: 'preset_crypt',
        hasCustomImage: false,
        larguraCols: 10,
        alturaRows: 10,
        escalaMetros: 1.5,
        gridVisivel: true,
        gridOpacidade: 0.35,
        ativo: true,
        fogAtivo: false,
        fogOcultas: [],
        ultimoPing: null,
        marcadoresArea: [],
        escuroAtivo: true,
        objetos: [
          {
            id: 'obj-1',
            tipo: 'tocha',
            col: 3,
            row: 3,
            nome: 'Tocha',
            visivel: true,
            aberto: false,
            raioLuz: 4,
          },
        ],
        updatedAt: '2026-12-29T12:00:00.000Z',
        posicoes: [{ combatenteId: 'comb-1', col: 1, row: 1, tamanho: 1, visivel: true }],
      },
    })

    getMock.mockResolvedValueOnce(mesaFase3)
    updateMapaMock.mockResolvedValueOnce(mesaFase3)

    renderPage()
    expect(await screen.findByTestId('mapa-light-layer')).toBeInTheDocument()
    expect(screen.getByTestId('mapa-objeto-obj-1')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Objeto' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Escuro' }))
    expect(updateMapaMock).toHaveBeenCalledWith('mesa-1', 'mapa-1', { escuroAtivo: false })
  })

  it('exibe badges de status no token e HUD estilo Owlbear Rodeo ao selecionar', async () => {
    const user = userEvent.setup()
    const mesaComStatus = baseMesa({
      currentUserId: 'mestre-1',
      membros: [
        {
          ...baseMesa().membros[0],
          hpTemp: 5,
          condicoes: ['Concentrando', 'Envenenado'],
        },
      ],
      mapaAtivo: {
        id: 'mapa-1',
        nome: 'Arena',
        presetId: 'preset_tavern',
        hasCustomImage: false,
        larguraCols: 10,
        alturaRows: 10,
        escalaMetros: 1.5,
        gridVisivel: true,
        gridOpacidade: 0.35,
        ativo: true,
        fogAtivo: false,
        fogOcultas: [],
        ultimoPing: null,
        marcadoresArea: [],
        escuroAtivo: false,
        objetos: [],
        updatedAt: '2026-12-29T12:00:00.000Z',
        posicoes: [{ combatenteId: 'comb-1', col: 2, row: 2, tamanho: 1, visivel: true }],
      },
    })

    getMock.mockResolvedValueOnce(mesaComStatus)
    toggleCondicaoMock.mockResolvedValueOnce(mesaComStatus)

    renderPage()
    expect(await screen.findByTestId('mapa-peca-status-comb-1')).toBeInTheDocument()
    expect(screen.getByTestId('mapa-token-status-hud')).toBeInTheDocument()
    expect(screen.getByText('CON')).toBeInTheDocument()
    expect(screen.getByText('ENV')).toBeInTheDocument()

    await user.selectOptions(screen.getByLabelText('Status rápido do token'), 'Atordoado')
    expect(toggleCondicaoMock).toHaveBeenCalledWith('mesa-1', {
      alvoTipo: 'MEMBRO',
      alvoId: 'mem-1',
      condicao: 'Atordoado',
    })
  })

  it('numera monstros repetidos, aplica alinhamento da imagem e responde a atalhos de teclado (Fase 4)', async () => {
    const user = userEvent.setup()
    const mesaFase4 = baseMesa({
      currentUserId: 'mestre-1',
      monstros: [
        {
          id: 'mon-1',
          tipo: 'MONSTRO',
          membroId: null,
          sheetId: null,
          nome: 'Goblin',
          iniciativa: 12,
          hpMax: 7,
          hpAtual: 7,
          hpTemp: 0,
          ca: 15,
          dex: 14,
          condicoes: [],
          posicionado: true,
          ordem: 1,
        },
        {
          id: 'mon-2',
          tipo: 'MONSTRO',
          membroId: null,
          sheetId: null,
          nome: 'Goblin #2',
          iniciativa: 10,
          hpMax: 7,
          hpAtual: 7,
          hpTemp: 0,
          ca: 15,
          dex: 14,
          condicoes: [],
          posicionado: true,
          ordem: 2,
        },
      ],
      mapaAtivo: {
        id: 'mapa-1',
        nome: 'Emboscada',
        presetId: 'preset_forest',
        hasCustomImage: false,
        larguraCols: 12,
        alturaRows: 12,
        escalaMetros: 1.5,
        gridVisivel: true,
        gridOpacidade: 0.35,
        ativo: true,
        fogAtivo: false,
        fogOcultas: [],
        ultimoPing: null,
        marcadoresArea: [],
        escuroAtivo: false,
        objetos: [],
        imagemOffsetX: 12,
        imagemOffsetY: -8,
        imagemEscala: 1.2,
        updatedAt: '2026-12-29T12:00:00.000Z',
        posicoes: [
          { combatenteId: 'mon-1', col: 3, row: 3, tamanho: 1, visivel: true },
          { combatenteId: 'mon-2', col: 5, row: 3, tamanho: 1, visivel: true },
        ],
      },
    })

    getMock.mockResolvedValueOnce(mesaFase4)

    renderPage()
    expect(await screen.findByTestId('mapa-peca-num-mon-1')).toHaveTextContent('#1')
    expect(screen.getByTestId('mapa-peca-num-mon-2')).toHaveTextContent('#2')

    const board = screen.getByTestId('mapa-board')
    expect(board.style.backgroundSize).toBe('120% 120%')

    // Atalho 'r' ativa ferramenta Régua e 'Escape' volta para Mover
    await user.keyboard('r')
    expect(screen.getByText('Arraste entre dois pontos para medir distância')).toBeInTheDocument()
    await user.keyboard('{Escape}')
    expect(screen.getByText(/Arraste sua peça para mover/)).toBeInTheDocument()
  })
})
