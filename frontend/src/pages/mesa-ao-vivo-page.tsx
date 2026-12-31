import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { PixelAvatarCanvas } from '../components/pixel-avatar-canvas'
import { PixelCharacterBuilder } from '../components/pixel-character-builder'
import { MesaMapaCanvas, type MapaPecaInfo } from '../components/mesa-mapa-canvas'
import { MesaMapaManagerDialog } from '../components/mesa-mapa-manager-dialog'
import {
  DEFAULT_CHARACTER_BUILD,
  MONSTER_PIXEL_PRESETS,
  type CharacterBuild,
} from '../data/pixel-creator-assets'
import {
  ArrowLeft,
  Backpack,
  BookOpen,
  Coffee,
  Crosshair,
  Dices,
  FlagOff,
  Heart,
  Map as MapIcon,
  MapPin,
  Palette,
  PawPrint,
  Play,
  ScrollText,
  Shield,
  SkipForward,
  Skull,
  Sparkles,
  Swords,
  Tent,
  Trash2,
  User,
  Wand2,
  X,
} from 'lucide-react'
import {
  addMembroItem,
  addMembroMagia,
  addMonstro,
  aplicarDanoCura,
  aplicarDescanso,
  atacar,
  ativarMapa,
  createMapa,
  createMapaArea,
  createMapaObjeto,
  createMapaPing,
  createRecurso,
  cycleDeathSave,
  deleteMapa,
  deleteMapaArea,
  deleteMapaObjeto,
  deleteMembroItem,
  deleteMembroMagia,
  deleteRecurso,
  editarIniciativa,
  encerrarIniciativa,
  getMesaAoVivo,
  iniciarIniciativaManual,
  proximoTurno,
  removeMapaPosicao,
  removeMonstro,
  rolarIniciativa,
  subscribeMesaAoVivo,
  toggleCondicao,
  toggleMonstroPosicionado,
  updateMapa,
  updateMapaFog,
  updateMapaObjeto,
  updateMembroItem,
  updateMembroMagia,
  updateMembroPixelAvatar,
  updateRecurso,
  uploadMapaImagem,
  upsertMapaPosicao,
} from '../lib/mesa-ao-vivo-api'
import type { CombatenteDto, MembroAoVivoDto, MesaAoVivoDto } from '../mesas/types'
import {
  ATAQUES_PRESETS,
  CONDICOES_5E,
  ITENS_PRESETS,
  MAGIAS_PRESETS,
  MONSTROS_PRESETS,
  RECURSOS_PRESETS,
} from '@/data/compendio-5e'
import { DiceRoller3D } from '@/components/dice-roller-3d'
import { ItemMagiaCard } from '@/components/item-magia-card'
import { MAGIAS_DETALHES } from '@/data/compendio-5e-detalhes'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { LoadingStatus, SkeletonContainer } from '@/components/ui/skeleton'

function hpBarColor(hp: number, hpMax: number): string {
  const pct = Math.round((hp / hpMax) * 100)
  if (pct < 35) return 'bg-rose-600'
  if (pct < 65) return 'bg-amber-500'
  return 'bg-emerald-600'
}

function saudeTexto(hp: number, hpMax: number): string {
  if (hp <= 0) return 'Caído'
  const ratio = hp / hpMax
  if (ratio > 0.75) return 'Saudável'
  if (ratio > 0.35) return 'Ferido'
  return 'Crítico'
}

type SelectedRef =
  | { kind: 'MEMBRO'; membro: MembroAoVivoDto }
  | { kind: 'COMBATENTE'; combatente: CombatenteDto; donoNome?: string }

export function MesaAoVivoPage() {
  const { id } = useParams<{ id: string }>()
  const [mesa, setMesa] = useState<MesaAoVivoDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [selectedKey, setSelectedKey] = useState<string>('')

  const [acaoTipo, setAcaoTipo] = useState<'dano' | 'cura' | 'hpTemp'>('dano')
  const [acaoValor, setAcaoValor] = useState<number>(5)
  const [acaoMotivo, setAcaoMotivo] = useState<string>('')

  const [atkNome, setAtkNome] = useState<string>('Ataque Corpo a Corpo')
  const [atkBonus, setAtkBonus] = useState<number>(5)
  const [atkFormula, setAtkFormula] = useState<string>('1d8+3')

  const [recNome, setRecNome] = useState<string>('')
  const [recMax, setRecMax] = useState<number>(2)
  const [recDescanso, setRecDescanso] = useState<'CURTO' | 'LONGO'>('LONGO')

  const [inspectorTab, setInspectorTab] = useState<'combate' | 'inventario' | 'grimorio'>('combate')
  const [itemNome, setItemNome] = useState<string>('')
  const [itemTipo, setItemTipo] = useState<string>('Item')
  const [itemQtd, setItemQtd] = useState<number>(1)

  const [magiaNome, setMagiaNome] = useState<string>('')
  const [magiaNivel, setMagiaNivel] = useState<number>(1)
  const [magiaEscola, setMagiaEscola] = useState<string>('Evocação')

  const [buscaBestiario, setBuscaBestiario] = useState<string>('')
  const [buscaItemPreset, setBuscaItemPreset] = useState<string>('')
  const [buscaMagiaPreset, setBuscaMagiaPreset] = useState<string>('')

  const [customMonNome, setCustomMonNome] = useState<string>('')
  const [customMonHp, setCustomMonHp] = useState<number>(20)
  const [customMonCa, setCustomMonCa] = useState<number>(13)
  const [customMonDex, setCustomMonDex] = useState<number>(12)
  const [customMonToken, setCustomMonToken] = useState<string>('')
  const [monsterTokens, setMonsterTokens] = useState<Record<string, string>>({})
  const [mapaManagerOpen, setMapaManagerOpen] = useState<boolean>(false)
  const [mobileSection, setMobileSection] = useState<'mapa' | 'iniciativa' | 'inspetor'>('mapa')
  const [editingMemberToken, setEditingMemberToken] = useState<{
    membroId: string
    nome: string
    draft: CharacterBuild
  } | null>(null)

  useEffect(() => {
    if (!id) return
    try {
      const raw = localStorage.getItem(`fichar:mesa:${id}:monster-tokens`)
      if (raw) setMonsterTokens(JSON.parse(raw) as Record<string, string>)
    } catch {
      // ignore storage errors
    }
  }, [id])

  function setCombatantPresetToken(combatenteId: string, presetId: string) {
    setMonsterTokens((prev) => {
      const next = { ...prev }
      if (!presetId) delete next[combatenteId]
      else next[combatenteId] = presetId
      if (id) {
        try {
          localStorage.setItem(`fichar:mesa:${id}:monster-tokens`, JSON.stringify(next))
        } catch {
          // ignore
        }
      }
      return next
    })
  }

  function resolveAvatar(ref: SelectedRef): Partial<CharacterBuild> | null {
    if (ref.kind === 'MEMBRO') return ref.membro.pixelAvatar ?? DEFAULT_CHARACTER_BUILD
    if (ref.combatente.pixelAvatar) return ref.combatente.pixelAvatar
    const presetId = monsterTokens[ref.combatente.id]
    return MONSTER_PIXEL_PRESETS.find((p) => p.id === presetId)?.build ?? null
  }

  function resolveAvatarImage(ref: SelectedRef): string | null {
    if (ref.kind !== 'COMBATENTE' || ref.combatente.pixelAvatar) return null
    const presetId = monsterTokens[ref.combatente.id]
    return MONSTER_PIXEL_PRESETS.find((p) => p.id === presetId)?.imageSrc ?? null
  }

  useEffect(() => {
    if (!id) return
    getMesaAoVivo(id)
      .then((data) => {
        setMesa(data)
        if (data.membros[0]) {
          setSelectedKey(`MEMBRO:${data.membros[0].id}`)
        }
      })
      .catch(() => setError('Não foi possível carregar a mesa ao vivo.'))

    return subscribeMesaAoVivo(id, () => {
      getMesaAoVivo(id).then(setMesa).catch(() => {})
    })
  }, [id])

  async function runAction(fn: () => Promise<MesaAoVivoDto>): Promise<void> {
    setAviso(null)
    try {
      const updated = await fn()
      setMesa(updated)
    } catch (err) {
      setAviso(err instanceof Error ? err.message : 'Erro ao executar ação')
    }
  }

  if (error) {
    return <p className="text-sm text-destructive">{error}</p>
  }
  if (!mesa) {
    return (
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-4 p-4 sm:p-6">
        <LoadingStatus loading message="Carregando mesa ao vivo..." />
        <SkeletonContainer className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <Button type="button" variant="outline" size="sm">
                Voltar
              </Button>
              <h2 className="w-44 text-xl font-bold">Mesa ao Vivo</h2>
            </div>
            <div className="flex gap-2">
              <Button type="button" variant="outline" size="sm">
                Descanso curto
              </Button>
              <Button type="button" size="sm">
                Rolar iniciativa
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle className="text-base">
                  <h3>Combatentes</h3>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col gap-2.5">
                  {[0, 1, 2, 3].map((idx) => (
                    <li key={idx} className="text-sm">
                      <span>Combatente da mesa</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card className="lg:col-span-6">
              <CardHeader>
                <CardTitle className="text-base">
                  <h3>Mapa tático</h3>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div data-skeleton-media="" className="aspect-video w-full rounded-xl" />
              </CardContent>
            </Card>

            <Card className="lg:col-span-3">
              <CardHeader>
                <CardTitle className="text-base">
                  <h3>Inspetor</h3>
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center gap-3">
                  <div data-skeleton-media="" className="avatar h-12 w-12 shrink-0" />
                  <div className="flex flex-1 flex-col gap-1">
                    <h4 className="text-sm font-semibold">Personagem selecionado</h4>
                    <p data-skeleton-lines="1" className="text-xs">HP e Classe de Armadura</p>
                  </div>
                </div>
                <p data-skeleton-lines="3" className="text-sm">
                  Atributos, ações e recursos do combatente selecionado
                </p>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" size="sm">
                    Atacar
                  </Button>
                  <Button type="button" variant="outline" size="sm">
                    Curar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </SkeletonContainer>
      </div>
    )
  }

  const isMestre = mesa.role === 'MESTRE'
  const combatenteAtual = mesa.combateAtivo ? mesa.iniciativa[mesa.turnoAtual] : undefined

  const allEntries: Array<{ key: string; ref: SelectedRef }> = [
    ...mesa.membros.map((m) => ({ key: `MEMBRO:${m.id}`, ref: { kind: 'MEMBRO' as const, membro: m } })),
    ...mesa.membros.flatMap((m) =>
      m.familiares.map((f) => ({
        key: `COMBATENTE:${f.id}`,
        ref: { kind: 'COMBATENTE' as const, combatente: f, donoNome: m.nome },
      })),
    ),
    ...mesa.monstros.map((g) => ({
      key: `COMBATENTE:${g.id}`,
      ref: { kind: 'COMBATENTE' as const, combatente: g },
    })),
  ]

  const selectedEntry = allEntries.find((e) => e.key === selectedKey) ?? allEntries[0]
  const selected = selectedEntry?.ref

  const iniByEntityKey = new Map<string, CombatenteDto>()
  if (mesa.combateAtivo) {
    for (const c of mesa.iniciativa) {
      if (c.tipo === 'MEMBRO' && c.membroId) {
        iniByEntityKey.set(`MEMBRO:${c.membroId}`, c)
      } else {
        iniByEntityKey.set(`COMBATENTE:${c.id}`, c)
      }
    }
  }

  const mapas = mesa.mapas ?? []
  const mapaAtivo = mesa.mapaAtivo ?? null
  const posicoesAtivas = new Set((mapaAtivo?.posicoes ?? []).map((p) => p.combatenteId))

  const pecasCatalogo = new Map<string, MapaPecaInfo>()
  for (const m of mesa.membros) {
    if (m.combatenteId) {
      pecasCatalogo.set(m.combatenteId, {
        combatenteId: m.combatenteId,
        entityKey: `MEMBRO:${m.id}`,
        nome: m.nome,
        tipo: 'MEMBRO',
        hpAtual: m.hpAtual,
        hpMax: m.hpMax,
        hpTemp: m.hpTemp,
        ca: m.ca,
        condicoes: m.condicoes,
        ownerUserId: m.userId,
        pixelAvatar: m.pixelAvatar ?? DEFAULT_CHARACTER_BUILD,
      })
    }
    for (const f of m.familiares) {
      pecasCatalogo.set(f.id, {
        combatenteId: f.id,
        entityKey: `COMBATENTE:${f.id}`,
        nome: f.nome,
        tipo: 'FAMILIAR',
        hpAtual: f.hpAtual,
        hpMax: f.hpMax,
        hpTemp: f.hpTemp,
        ca: f.ca,
        condicoes: f.condicoes,
        ownerUserId: m.userId,
        pixelAvatar: resolveAvatar({ kind: 'COMBATENTE', combatente: f, donoNome: m.nome }),
      })
    }
  }
  for (const g of mesa.monstros) {
    pecasCatalogo.set(g.id, {
      combatenteId: g.id,
      entityKey: `COMBATENTE:${g.id}`,
      nome: g.nome,
      tipo: 'MONSTRO',
      hpAtual: g.hpAtual,
      hpMax: g.hpMax,
      hpTemp: g.hpTemp,
      ca: g.ca,
      condicoes: g.condicoes,
      pixelAvatar: resolveAvatar({ kind: 'COMBATENTE', combatente: g }),
    })
  }

  const currentMesaId = mesa.id

  function handleMovePecaNoMapa(combatenteId: string, col: number, row: number): void {
    if (!mapaAtivo) return
    const activeMapId = mapaAtivo.id
    setMesa((prev) => {
      if (!prev?.mapaAtivo) return prev
      return {
        ...prev,
        mapaAtivo: {
          ...prev.mapaAtivo,
          posicoes: prev.mapaAtivo.posicoes.map((p) =>
            p.combatenteId === combatenteId ? { ...p, col, row } : p,
          ),
        },
      }
    })
    void runAction(() => upsertMapaPosicao(currentMesaId, activeMapId, combatenteId, { col, row }))
  }

  function findNextFreeCellOnActiveMap(): { col: number; row: number } {
    if (!mapaAtivo) return { col: 0, row: 0 }
    const occupied = new Set<string>()
    for (const p of mapaAtivo.posicoes) {
      for (let dx = 0; dx < p.tamanho; dx++) {
        for (let dy = 0; dy < p.tamanho; dy++) {
          occupied.add(`${p.col + dx},${p.row + dy}`)
        }
      }
    }
    for (let r = 1; r < mapaAtivo.alturaRows; r++) {
      for (let c = 1; c < mapaAtivo.larguraCols; c++) {
        if (!occupied.has(`${c},${r}`)) return { col: c, row: r }
      }
    }
    return { col: 0, row: 0 }
  }

  function handleArbitrario(e: React.FormEvent): void {
    e.preventDefault()
    if (!id || !selectedEntry) return
    const [alvoTipo, alvoId] = selectedEntry.key.split(':') as ['MEMBRO' | 'COMBATENTE', string]
    runAction(() =>
      aplicarDanoCura(id, {
        alvoTipo,
        alvoId,
        tipo: acaoTipo,
        valor: Math.max(1, acaoValor || 1),
        ator: 'Mestre',
        motivo: acaoMotivo.trim() || null,
      }),
    )
    setAcaoMotivo('')
  }

  function handleAtacar(e: React.FormEvent): void {
    e.preventDefault()
    if (!id || !selectedEntry) return
    const [alvoTipo, alvoId] = selectedEntry.key.split(':') as ['MEMBRO' | 'COMBATENTE', string]
    const atorNome = combatenteAtual?.nome ?? mesa?.membros[0]?.nome ?? 'Mestre'
    runAction(() =>
      atacar(id, {
        atorNome,
        alvoTipo,
        alvoId,
        nomeAtaque: atkNome.trim() || 'Ataque',
        bonusAtaque: atkBonus,
        formulaDano: atkFormula.trim() || '1d6',
        aplicarDano: true,
      }),
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Top Encounter Header (D&D Beyond style + Glassify) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/70 bg-white/75 px-4 py-3 shadow-[0_8px_30px_rgb(15,23,42,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-slate-900/70 dark:shadow-[0_8px_30px_rgb(0,0,0,0.45)]">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <Swords className="size-5 text-rose-500" />
            {mesa.name} — Ao Vivo
          </h2>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
              mesa.combateAtivo
                ? 'bg-rose-100 text-rose-700'
                : 'bg-secondary text-muted-foreground'
            }`}
          >
            {mesa.combateAtivo
              ? `Rodada ${mesa.rodada} · Vez de: ${combatenteAtual?.nome ?? '—'}`
              : 'Fora de combate'}
          </span>
        </div>

        <div className="flex flex-nowrap items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 [&>*]:shrink-0">
          {isMestre && (
            <>
              <Button size="sm" variant="outline" onClick={() => runAction(() => rolarIniciativa(mesa.id))}>
                <Dices className="size-3.5" />
                Rolar iniciativa
              </Button>
              {!mesa.combateAtivo && (
                <Button size="sm" variant="outline" onClick={() => runAction(() => iniciarIniciativaManual(mesa.id))}>
                  <Play className="size-3.5" />
                  Iniciar combate
                </Button>
              )}
              <Button
                size="sm"
                className="bg-rose-600 text-white hover:bg-rose-700"
                disabled={!mesa.combateAtivo}
                onClick={() => runAction(() => proximoTurno(mesa.id))}
              >
                <SkipForward className="size-3.5" />
                Próximo turno ▶
              </Button>
              <Button
                size="sm"
                variant="outline"
                disabled={!mesa.combateAtivo}
                onClick={() => runAction(() => encerrarIniciativa(mesa.id))}
              >
                <FlagOff className="size-3.5" />
                Encerrar iniciativa
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setMapaManagerOpen(true)}
              >
                <MapIcon className="size-3.5" />
                Mapas
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => runAction(() => aplicarDescanso(mesa.id, 'CURTO'))}
              >
                <Coffee className="size-3.5" />
                Descanso curto
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => runAction(() => aplicarDescanso(mesa.id, 'LONGO'))}
              >
                <Tent className="size-3.5" />
                Descanso longo
              </Button>
            </>
          )}
          <Button asChild variant="outline" size="sm">
            <Link to="/compendio">
              <BookOpen className="size-3.5" />
              Compêndio
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to={`/mesas/${mesa.id}`}>
              <ArrowLeft className="size-3.5" />
              Voltar ao lobby
            </Link>
          </Button>
        </div>
      </div>

      {aviso && (
        <div
          role="alert"
          className="flex items-center justify-between rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900"
        >
          <span>{aviso}</span>
          <Button size="sm" variant="ghost" onClick={() => setAviso(null)}>
            Fechar
          </Button>
        </div>
      )}

      {/* Alternador rápido de abas no Mobile / Tablet */}
      <div
        role="tablist"
        aria-label="Seções da mesa ao vivo"
        className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/60 bg-white/70 p-1 backdrop-blur-md xl:hidden dark:border-white/10 dark:bg-slate-900/70"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileSection === 'mapa'}
          onClick={() => setMobileSection('mapa')}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
            mobileSection === 'mapa'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-muted-foreground hover:bg-muted/60'
          }`}
        >
          <MapIcon className="size-3.5" />
          Mapa
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileSection === 'iniciativa'}
          onClick={() => setMobileSection('iniciativa')}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
            mobileSection === 'iniciativa'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-muted-foreground hover:bg-muted/60'
          }`}
        >
          <Swords className="size-3.5" />
          Iniciativa
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileSection === 'inspetor'}
          onClick={() => setMobileSection('inspetor')}
          className={`flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-semibold transition-colors ${
            mobileSection === 'inspetor'
              ? 'bg-primary text-primary-foreground shadow-xs'
              : 'text-muted-foreground hover:bg-muted/60'
          }`}
        >
          <Crosshair className="size-3.5" />
          Inspetor
        </button>
      </div>

      {/* 3-Column VTT Split: Left = Initiative & Combatants | Center = Tactical Map | Right = Inspector & Log */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[340px_minmax(0,1fr)_370px]">
        {/* LEFT COLUMN */}
        <div className={`${mobileSection === 'iniciativa' ? 'flex' : 'hidden'} flex-col gap-4 xl:flex`}>
          <Card className="overflow-hidden">
            <CardHeader className="flex flex-col items-stretch gap-2.5 pb-3">
              <CardTitle className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                <Swords className="size-4 shrink-0 text-rose-500" />
                <span className="truncate">
                  Combatentes & Iniciativa {mesa.combateAtivo ? `· Rodada ${mesa.rodada}` : ''}
                </span>
              </CardTitle>
              {isMestre && (
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <Input
                      aria-label="Filtrar bestiário"
                      className="h-8 min-w-0 flex-1 text-xs"
                      placeholder="Buscar monstro..."
                      value={buscaBestiario}
                      onChange={(e) => setBuscaBestiario(e.target.value)}
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 shrink-0 px-2.5 text-xs"
                      onClick={() =>
                        runAction(() => addMonstro(mesa.id, { nome: 'Ogro', hpMax: 59, ca: 11, dex: 8 }))
                      }
                    >
                      + Ogro
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 shrink-0 px-2.5 text-xs"
                      onClick={() =>
                        runAction(() => addMonstro(mesa.id, { nome: 'Goblin', hpMax: 7, ca: 15, dex: 14 }))
                      }
                    >
                      + Goblin
                    </Button>
                  </div>
                  <select
                    aria-label="Bestiário rápido"
                    className="h-8 w-full min-w-0 truncate rounded-md border border-input bg-background px-2 text-xs text-foreground"
                    value=""
                    onChange={(e) => {
                      const preset = MONSTROS_PRESETS.find((m) => m.nome === e.target.value)
                      if (preset) {
                        runAction(() =>
                          addMonstro(mesa.id, {
                            nome: preset.nome,
                            hpMax: preset.hpMax,
                            ca: preset.ca,
                            dex: preset.dex,
                          }),
                        )
                      }
                    }}
                  >
                    {(() => {
                      const fq = buscaBestiario.trim().toLowerCase()
                      const filtered = fq
                        ? MONSTROS_PRESETS.filter(
                            (m) =>
                              m.nome.toLowerCase().includes(fq) ||
                              m.nd.toLowerCase().includes(fq),
                          )
                        : MONSTROS_PRESETS
                      return (
                        <>
                          <option value="">+ Bestiário ({filtered.length})</option>
                          {filtered.slice(0, 60).map((m) => (
                            <option key={m.nome} value={m.nome}>
                              {m.nome} (ND {m.nd} · {m.hpMax} PV · CA {m.ca})
                            </option>
                          ))}
                        </>
                      )
                    })()}
                  </select>
                </div>
              )}
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              {isMestre && (
                <details className="mb-1 rounded-lg border border-dashed px-2.5 py-1.5 text-xs">
                  <summary className="cursor-pointer font-medium text-muted-foreground">
                    + Criar monstro customizado
                  </summary>
                  <form
                    className="mt-2 flex flex-wrap items-end gap-1.5"
                    onSubmit={async (e) => {
                      e.preventDefault()
                      if (!customMonNome.trim()) return
                      const nome = customMonNome.trim()
                      const prevIds = new Set(mesa.monstros.map((m) => m.id))
                      const chosenToken = customMonToken
                      setAviso(null)
                      try {
                        const updated = await addMonstro(mesa.id, {
                          nome,
                          hpMax: Math.max(1, customMonHp || 1),
                          ca: Math.max(1, customMonCa || 10),
                          dex: Math.max(1, customMonDex || 10),
                        })
                        setMesa(updated)
                        if (chosenToken) {
                          const created = updated.monstros.find((m) => !prevIds.has(m.id))
                          if (created) setCombatantPresetToken(created.id, chosenToken)
                        }
                      } catch (err) {
                        setAviso(err instanceof Error ? err.message : 'Erro ao executar ação')
                      }
                      setCustomMonNome('')
                      setCustomMonToken('')
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Nome (ex.: Chefe Orc)"
                      className="min-w-32 flex-1 rounded border bg-background px-2 py-1 text-xs"
                      value={customMonNome}
                      onChange={(e) => setCustomMonNome(e.target.value)}
                    />
                    <input
                      type="number"
                      min={1}
                      title="PV Máximo"
                      className="w-16 rounded border bg-background px-2 py-1 text-xs"
                      value={customMonHp}
                      onChange={(e) => setCustomMonHp(Number(e.target.value))}
                    />
                    <input
                      type="number"
                      min={1}
                      max={40}
                      title="CA"
                      className="w-14 rounded border bg-background px-2 py-1 text-xs"
                      value={customMonCa}
                      onChange={(e) => setCustomMonCa(Number(e.target.value))}
                    />
                    <input
                      type="number"
                      min={1}
                      max={30}
                      title="Destreza"
                      className="w-14 rounded border bg-background px-2 py-1 text-xs"
                      value={customMonDex}
                      onChange={(e) => setCustomMonDex(Number(e.target.value))}
                    />
                    <select
                      aria-label="Token do novo monstro"
                      title="Token Pixel Art"
                      className="rounded border bg-background px-2 py-1 text-xs"
                      value={customMonToken}
                      onChange={(e) => setCustomMonToken(e.target.value)}
                    >
                      <option value="">Token: Padrão</option>
                      {MONSTER_PIXEL_PRESETS.map((preset) => (
                        <option key={preset.id} value={preset.id}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                    {customMonToken && (() => {
                      const preset = MONSTER_PIXEL_PRESETS.find((p) => p.id === customMonToken)
                      if (!preset) return null
                      if (preset.imageSrc) {
                        return (
                          <img
                            src={preset.imageSrc}
                            alt={preset.label}
                            className="size-7 shrink-0 rounded border border-border/60 bg-slate-950/30 object-cover"
                            style={{ imageRendering: 'pixelated' }}
                          />
                        )
                      }
                      return preset.build ? (
                        <PixelAvatarCanvas
                          build={preset.build}
                          className="size-7 shrink-0 rounded border border-border/60 bg-slate-950/30"
                        />
                      ) : null
                    })()}
                    <Button type="submit" size="sm">
                      Adicionar
                    </Button>
                  </form>
                </details>
              )}
              {allEntries.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum participante na mesa.</p>
              ) : (
                allEntries.map(({ key, ref }) => {
                  const isSelected = selectedEntry?.key === key
                  const iniEntry = iniByEntityKey.get(key)
                  const isTurn = Boolean(
                    combatenteAtual &&
                      ((ref.kind === 'MEMBRO' &&
                        combatenteAtual.tipo === 'MEMBRO' &&
                        combatenteAtual.membroId === ref.membro.id) ||
                        (ref.kind === 'COMBATENTE' && combatenteAtual.id === ref.combatente.id)),
                  )

                  const nome = ref.kind === 'MEMBRO' ? ref.membro.nome : ref.combatente.nome
                  const hpAtual = ref.kind === 'MEMBRO' ? ref.membro.hpAtual : ref.combatente.hpAtual
                  const hpMax = ref.kind === 'MEMBRO' ? ref.membro.hpMax : ref.combatente.hpMax
                  const hpTemp = ref.kind === 'MEMBRO' ? ref.membro.hpTemp : ref.combatente.hpTemp
                  const ca = ref.kind === 'MEMBRO' ? ref.membro.ca : ref.combatente.ca
                  const condicoes = ref.kind === 'MEMBRO' ? ref.membro.condicoes : ref.combatente.condicoes
                  const isMonstro = ref.kind === 'COMBATENTE' && ref.combatente.tipo === 'MONSTRO'
                  const isFamiliar = ref.kind === 'COMBATENTE' && ref.combatente.tipo === 'FAMILIAR'
                  const pct = Math.max(0, Math.min(100, Math.round((hpAtual / hpMax) * 100)))
                  const [alvoTipo, alvoId] = key.split(':') as ['MEMBRO' | 'COMBATENTE', string]

                  return (
                    <div
                      key={key}
                      onClick={() => setSelectedKey(key)}
                      className={`cursor-pointer rounded-lg border p-3 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                        isTurn
                          ? 'border-rose-500 bg-rose-50/70 ring-1 ring-rose-500 backdrop-blur-sm dark:bg-rose-950/50'
                          : isSelected
                            ? 'border-blue-500 bg-blue-50/50 backdrop-blur-sm dark:bg-blue-950/40'
                            : 'border-white/70 bg-white/60 hover:bg-white/85 backdrop-blur-sm dark:border-white/10 dark:bg-slate-800/60 dark:hover:bg-slate-800/80'
                      } ${isFamiliar ? 'ml-5 border-l-4' : ''}`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-2 font-semibold">
                            {isTurn && <Play className="size-3 fill-rose-500 text-rose-500" />}
                            {(() => {
                              const avatar = resolveAvatar(ref)
                              const avatarImg = resolveAvatarImage(ref)
                              const tokenClass = `size-9 shrink-0 rounded-lg border bg-slate-950/30 transition-all ${
                                hpAtual === 0
                                  ? 'border-rose-500/60 opacity-50 grayscale'
                                  : isTurn
                                    ? 'border-rose-500 ring-2 ring-rose-500/70'
                                    : 'border-border/60'
                              }`
                              if (avatarImg) {
                                return (
                                  <img
                                    src={avatarImg}
                                    alt={nome}
                                    className={`${tokenClass} object-cover`}
                                    style={{ imageRendering: 'pixelated' }}
                                  />
                                )
                              }
                              if (avatar) {
                                return <PixelAvatarCanvas build={avatar} className={tokenClass} />
                              }
                              if (isMonstro) return <Skull className="size-3.5 text-rose-500" />
                              if (isFamiliar) return <PawPrint className="size-3.5 text-amber-500" />
                              return <User className="size-3.5 text-sky-500" />
                            })()}
                            {nome}
                          </span>
                          {ca !== null && (
                            <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950/60 dark:text-blue-200">
                              <Shield className="size-3" />
                              CA {ca}
                            </span>
                          )}
                          {hpTemp > 0 && (
                            <span className="inline-flex items-center gap-1 rounded bg-sky-100 px-1.5 py-0.5 text-xs text-sky-800 dark:bg-sky-950/60 dark:text-sky-200">
                              <Sparkles className="size-3" />
                              +{hpTemp} Temp
                            </span>
                          )}
                          {hpAtual === 0 && (
                            <span className="inline-flex items-center gap-1 rounded bg-rose-100 px-1.5 py-0.5 text-xs font-semibold text-rose-700 dark:bg-rose-950/70 dark:text-rose-200">
                              <Skull className="size-3" />
                              CAÍDO
                            </span>
                          )}
                          {condicoes.map((c) => (
                            <span key={c} className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-900">
                              {c}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <span className="inline-flex items-center gap-1 text-sm font-medium tabular-nums">
                            <Heart className="size-3.5 text-rose-500" />
                            {isMonstro && !isMestre ? saudeTexto(hpAtual, hpMax) : `${hpAtual}/${hpMax} PV`}
                          </span>
                          {(() => {
                            const combId = iniEntry?.id ?? (ref.kind === 'MEMBRO' ? ref.membro.combatenteId : ref.combatente.id)
                            const iniVal = iniEntry?.iniciativa ?? (ref.kind === 'MEMBRO' ? (ref.membro.iniciativa ?? 0) : ref.combatente.iniciativa)
                            if (!combId) return null
                            if (isMestre) {
                              return (
                                <input
                                  key={`${combId}-${iniVal}`}
                                  type="number"
                                  aria-label={`Iniciativa de ${nome}`}
                                  title="Iniciativa (edite para definir manualmente)"
                                  className="w-14 rounded border bg-background px-1.5 py-0.5 text-center text-xs"
                                  defaultValue={iniVal}
                                  onBlur={(e) => {
                                    const val = Number(e.target.value)
                                    if (!Number.isNaN(val) && val !== iniVal) {
                                      runAction(() => editarIniciativa(mesa.id, combId, val))
                                    }
                                  }}
                                />
                              )
                            }
                            return iniEntry ? (
                              <span className="rounded bg-muted px-1.5 py-0.5 text-xs font-semibold">
                                Ini {iniEntry.iniciativa}
                              </span>
                            ) : null
                          })()}
                        </div>
                      </div>

                      {(!isMonstro || isMestre) && (
                        <div className="my-2 h-2 w-full overflow-hidden rounded-full bg-secondary">
                          <div className={`h-full transition-[width] duration-300 ease-out ${hpBarColor(hpAtual, hpMax)}`} style={{ width: `${pct}%` }} />
                        </div>
                      )}

                      {isMestre && (
                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1" onClick={(e) => e.stopPropagation()}>
                          <div className="flex flex-wrap gap-1">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                runAction(() =>
                                  aplicarDanoCura(mesa.id, {
                                    alvoTipo,
                                    alvoId,
                                    tipo: 'dano',
                                    valor: 5,
                                    ator: 'Mestre',
                                  }),
                                )
                              }
                            >
                              −5
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                runAction(() =>
                                  aplicarDanoCura(mesa.id, {
                                    alvoTipo,
                                    alvoId,
                                    tipo: 'cura',
                                    valor: 5,
                                    ator: 'Mestre',
                                  }),
                                )
                              }
                            >
                              +5
                            </Button>
                            {(() => {
                              const combId =
                                ref.kind === 'MEMBRO' ? ref.membro.combatenteId : ref.combatente.id
                              if (!mapaAtivo || !combId || posicoesAtivas.has(combId)) return null
                              return (
                                <Button
                                  size="sm"
                                  variant="outline"
                                  title="Colocar este combatente no mapa ativo"
                                  onClick={() => {
                                    const cell = findNextFreeCellOnActiveMap()
                                    void runAction(() =>
                                      upsertMapaPosicao(mesa.id, mapaAtivo.id, combId, {
                                        col: cell.col,
                                        row: cell.row,
                                        tamanho: 1,
                                        visivel: true,
                                      }),
                                    )
                                  }}
                                >
                                  <MapPin className="size-3" />
                                  Mapa
                                </Button>
                              )
                            })()}
                          </div>
                          {isMonstro && (
                            <div className="flex gap-1.5">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() =>
                                  runAction(() =>
                                    toggleMonstroPosicionado(
                                      mesa.id,
                                      ref.combatente.id,
                                      !ref.combatente.posicionado,
                                    ),
                                  )
                                }
                              >
                                {ref.combatente.posicionado ? 'Retirar de cena' : 'Posicionar'}
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => runAction(() => removeMonstro(mesa.id, ref.combatente.id))}
                              >
                                <Trash2 className="size-3.5" />
                                Remover
                              </Button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })
              )}
            </CardContent>
          </Card>
        </div>

        {/* CENTER COLUMN: TACTICAL MAP */}
        <div className={`${mobileSection === 'mapa' ? 'flex' : 'hidden'} flex-col gap-4 xl:flex`}>
          <MesaMapaCanvas
            mesaId={mesa.id}
            mapa={mapaAtivo}
            mapas={mapas}
            isMestre={isMestre}
            currentUserId={mesa.currentUserId}
            combatenteTurnoId={combatenteAtual?.id ?? null}
            selectedEntityKey={selectedEntry?.key}
            pecasCatalogo={pecasCatalogo}
            onSelectEntity={(entityKey) => setSelectedKey(entityKey)}
            onMovePeca={handleMovePecaNoMapa}
            onAtivarMapa={(mapaId) => void runAction(() => ativarMapa(mesa.id, mapaId))}
            onToggleGrid={(visivel) => {
              if (!mapaAtivo) return
              void runAction(() => updateMapa(mesa.id, mapaAtivo.id, { gridVisivel: visivel }))
            }}
            onOpenManager={() => setMapaManagerOpen(true)}
            onQuickCreateDefaultMapa={() =>
              void runAction(() =>
                createMapa(mesa.id, {
                  nome: 'Taverna do Javali',
                  presetId: 'preset_tavern',
                  larguraCols: 20,
                  alturaRows: 15,
                  ativar: true,
                }),
              )
            }
            onUpdateFog={(input) => {
              if (!mapaAtivo) return
              void runAction(() => updateMapaFog(mesa.id, mapaAtivo.id, input))
            }}
            onPing={(col, row) => {
              if (!mapaAtivo) return
              void runAction(() => createMapaPing(mesa.id, mapaAtivo.id, { col, row }))
            }}
            onCreateArea={(input) => {
              if (!mapaAtivo) return
              void runAction(() => createMapaArea(mesa.id, mapaAtivo.id, input))
            }}
            onDeleteArea={(areaId) => {
              if (!mapaAtivo) return
              void runAction(() => deleteMapaArea(mesa.id, mapaAtivo.id, areaId))
            }}
            onToggleEscuro={(escuroAtivo) => {
              if (!mapaAtivo) return
              void runAction(() => updateMapa(mesa.id, mapaAtivo.id, { escuroAtivo }))
            }}
            onCreateObjeto={(input) => {
              if (!mapaAtivo) return
              void runAction(() => createMapaObjeto(mesa.id, mapaAtivo.id, input))
            }}
            onUpdateObjeto={(objetoId, input) => {
              if (!mapaAtivo) return
              void runAction(() => updateMapaObjeto(mesa.id, mapaAtivo.id, objetoId, input))
            }}
            onDeleteObjeto={(objetoId) => {
              if (!mapaAtivo) return
              void runAction(() => deleteMapaObjeto(mesa.id, mapaAtivo.id, objetoId))
            }}
            onQuickHp={(entityKey, tipo, valor) => {
              const [alvoTipo, alvoId] = entityKey.split(':') as ['MEMBRO' | 'COMBATENTE', string]
              void runAction(() =>
                aplicarDanoCura(mesa.id, {
                  alvoTipo,
                  alvoId,
                  tipo,
                  valor,
                  ator: 'Mestre',
                }),
              )
            }}
            onToggleCondicao={(entityKey, condicao) => {
              const [alvoTipo, alvoId] = entityKey.split(':') as ['MEMBRO' | 'COMBATENTE', string]
              void runAction(() => toggleCondicao(mesa.id, { alvoTipo, alvoId, condicao }))
            }}
          />
        </div>

        {/* RIGHT COLUMN: INSPECTOR + LOG */}
        <div className={`${mobileSection === 'inspetor' ? 'flex' : 'hidden'} flex-col gap-4 xl:flex`}>
          {selected && (
            <Card>
              <CardHeader className="pb-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <CardTitle className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                    {(() => {
                      const avatar = resolveAvatar(selected)
                      const avatarImg = resolveAvatarImage(selected)
                      if (avatarImg) {
                        return (
                          <img
                            src={avatarImg}
                            alt={selected.kind === 'MEMBRO' ? selected.membro.nome : selected.combatente.nome}
                            className="size-9 shrink-0 rounded-lg border border-border/60 bg-slate-950/30 object-cover"
                            style={{ imageRendering: 'pixelated' }}
                          />
                        )
                      }
                      return avatar ? (
                        <PixelAvatarCanvas
                          build={avatar}
                          className="size-9 shrink-0 rounded-lg border border-border/60 bg-slate-950/30"
                        />
                      ) : (
                        <Crosshair className="size-4 text-sky-500" />
                      )
                    })()}
                    Inspetor · {selected.kind === 'MEMBRO' ? selected.membro.nome : selected.combatente.nome}
                  </CardTitle>
                  {selected.kind === 'MEMBRO' && (
                    <div className="flex gap-1">
                      <Button
                        type="button"
                        size="sm"
                        variant={inspectorTab === 'combate' ? 'default' : 'outline'}
                        onClick={() => setInspectorTab('combate')}
                      >
                        <Swords className="size-3" />
                        Combate
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={inspectorTab === 'inventario' ? 'default' : 'outline'}
                        onClick={() => setInspectorTab('inventario')}
                      >
                        <Backpack className="size-3" />
                        Inventário ({selected.membro.inventario?.length ?? 0})
                      </Button>
                       <Button
                         type="button"
                         size="sm"
                         variant={inspectorTab === 'grimorio' ? 'default' : 'outline'}
                         onClick={() => setInspectorTab('grimorio')}
                       >
                         <Wand2 className="size-3" />
                         Grimório ({selected.membro.grimorio?.length ?? 0})
                       </Button>
                       {(isMestre ||
                         (Boolean(mesa.currentUserId) &&
                           selected.membro.userId === mesa.currentUserId)) && (
                         <Button
                           type="button"
                           size="sm"
                           variant="outline"
                           title="Personalizar bonequinho do personagem (salva na ficha e atualiza o token no mapa)"
                           onClick={() =>
                             setEditingMemberToken({
                               membroId: selected.membro.id,
                               nome: selected.membro.nome,
                               draft: {
                                 ...DEFAULT_CHARACTER_BUILD,
                                 ...(selected.membro.pixelAvatar ?? {}),
                               },
                             })
                           }
                         >
                           <Palette className="size-3" />
                           Token
                         </Button>
                       )}
                     </div>
                  )}
                </div>
              </CardHeader>
              <CardContent className="flex flex-col gap-3 text-xs">
                {(selected.kind !== 'MEMBRO' || inspectorTab === 'combate') && (
                  <>
                    {/* Conditions & Death Saves */}
                {isMestre && (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {(selected.kind === 'MEMBRO' ? selected.membro.condicoes : selected.combatente.condicoes).map((c) => {
                        const [alvoTipo, alvoId] = selectedEntry.key.split(':') as ['MEMBRO' | 'COMBATENTE', string]
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => runAction(() => toggleCondicao(mesa.id, { alvoTipo, alvoId, condicao: c }))}
                            className="rounded bg-amber-100 px-2 py-0.5 text-amber-900"
                          >
                            {c} ×
                          </button>
                        )
                      })}
                    </div>
                    <select
                      aria-label="Adicionar condição"
                      className="rounded border bg-background px-2 py-1 text-xs"
                      value=""
                      onChange={(e) => {
                        if (!e.target.value) return
                        const [alvoTipo, alvoId] = selectedEntry.key.split(':') as ['MEMBRO' | 'COMBATENTE', string]
                        runAction(() => toggleCondicao(mesa.id, { alvoTipo, alvoId, condicao: e.target.value }))
                      }}
                    >
                      <option value="">+ condição</option>
                      {CONDICOES_5E.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                {isMestre && selected.kind === 'COMBATENTE' && !selected.combatente.pixelAvatar && (
                  <div className="flex items-center justify-between gap-2 rounded-md border border-border/60 bg-muted/30 px-2.5 py-1.5">
                    <span className="font-medium text-muted-foreground">Token Pixel Art</span>
                    <select
                      aria-label="Token Pixel Art do combatente"
                      className="rounded border bg-background px-2 py-1 text-xs"
                      value={monsterTokens[selected.combatente.id] ?? ''}
                      onChange={(e) => setCombatantPresetToken(selected.combatente.id, e.target.value)}
                    >
                      <option value="">Ícone padrão</option>
                      {MONSTER_PIXEL_PRESETS.map((preset) => (
                        <option key={preset.id} value={preset.id}>
                          {preset.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {selected.kind === 'MEMBRO' && selected.membro.hpAtual === 0 && (
                  <div className="flex items-center justify-between rounded border border-rose-200 bg-rose-50 px-2.5 py-1.5">
                    <span className="font-semibold text-rose-800">Testes contra a morte:</span>
                    <div className="flex gap-3">
                      <button
                        type="button"
                        disabled={!isMestre}
                        onClick={() => runAction(() => cycleDeathSave(mesa.id, { membroId: selected.membro.id, campo: 'sucessos' }))}
                        className="underline"
                      >
                        Sucessos: {selected.membro.deathSaves.sucessos}/3
                      </button>
                      <button
                        type="button"
                        disabled={!isMestre}
                        onClick={() => runAction(() => cycleDeathSave(mesa.id, { membroId: selected.membro.id, campo: 'falhas' }))}
                        className="underline"
                      >
                        Falhas: {selected.membro.deathSaves.falhas}/3
                      </button>
                    </div>
                  </div>
                )}

                {/* Resources & Spell Slots */}
                {selected.kind === 'MEMBRO' && ((selected.membro.recursos?.length ?? 0) > 0 || isMestre) && (
                  <div className="flex flex-col gap-1.5 border-t pt-2.5">
                    <span className="font-semibold text-muted-foreground">Recursos & Espaços</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(selected.membro.recursos ?? []).map((r) => (
                        <div key={r.id} className="flex items-center gap-1 rounded border bg-muted/40 px-2 py-0.5">
                          <span className="font-medium">{r.nome}:</span>
                          <span className="tabular-nums">
                            {r.atual}/{r.max}
                          </span>
                          {isMestre && (
                            <>
                              <button
                                type="button"
                                className="px-1 underline"
                                onClick={() => runAction(() => updateRecurso(mesa.id, r.id, { delta: -1 }))}
                              >
                                −
                              </button>
                              <button
                                type="button"
                                className="px-1 underline"
                                onClick={() => runAction(() => updateRecurso(mesa.id, r.id, { delta: 1 }))}
                              >
                                +
                              </button>
                              <button
                                type="button"
                                aria-label={`Remover ${r.nome}`}
                                className="px-1 text-destructive"
                                onClick={() => runAction(() => deleteRecurso(mesa.id, r.id))}
                              >
                                ×
                              </button>
                            </>
                          )}
                        </div>
                      ))}
                    </div>
                    {isMestre && (
                      <div className="flex flex-col gap-1.5">
                        <select
                          aria-label="Preset de recurso"
                          className="rounded border bg-background px-2 py-1 text-xs"
                          value=""
                          onChange={(e) => {
                            const preset = RECURSOS_PRESETS.find((r) => r.nome === e.target.value)
                            if (preset) {
                              const mId = selected.membro.id
                              runAction(() =>
                                createRecurso(mesa.id, {
                                  membroId: mId,
                                  nome: preset.nome,
                                  max: preset.max,
                                  descanso: preset.descanso,
                                }),
                              )
                            }
                          }}
                        >
                          <option value="">+ Preset de recurso / espaço de magia</option>
                          {RECURSOS_PRESETS.map((r) => (
                            <option key={r.nome} value={r.nome}>
                              {r.nome} ({r.max} · {r.descanso === 'CURTO' ? 'Desc. Curto' : 'Desc. Longo'})
                            </option>
                          ))}
                        </select>
                        <form
                          className="flex flex-wrap items-center gap-1.5"
                          onSubmit={(e) => {
                            e.preventDefault()
                            if (!recNome.trim()) return
                            const mId = selected.membro.id
                            runAction(() => createRecurso(mesa.id, { membroId: mId, nome: recNome.trim(), max: Math.max(1, recMax || 1), descanso: recDescanso }))
                            setRecNome('')
                          }}
                        >
                          <input
                            type="text"
                            placeholder="+ recurso (ex.: Espaços 1º)"
                            className="w-36 rounded border bg-background px-1.5 py-0.5 text-xs"
                            value={recNome}
                            onChange={(e) => setRecNome(e.target.value)}
                          />
                          <input
                            type="number"
                            min={1}
                            max={99}
                            className="w-12 rounded border bg-background px-1.5 py-0.5 text-xs"
                            value={recMax}
                            onChange={(e) => setRecMax(Number(e.target.value))}
                          />
                          <select
                            className="rounded border bg-background px-1.5 py-0.5 text-xs"
                            value={recDescanso}
                            onChange={(e) => setRecDescanso(e.target.value as 'CURTO' | 'LONGO')}
                          >
                            <option value="CURTO">Desc. Curto</option>
                            <option value="LONGO">Desc. Longo</option>
                          </select>
                          <Button type="submit" size="sm" variant="ghost">
                            Adicionar
                          </Button>
                        </form>
                      </div>
                    )}
                  </div>
                )}

                {/* Attack Roller */}
                {isMestre && (
                  <form onSubmit={handleAtacar} className="flex flex-col gap-2 border-t pt-2.5">
                    <span className="flex items-center justify-between gap-2 font-semibold text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Swords className="size-3.5 text-rose-500" />
                        Rolar Ataque ({combatenteAtual?.nome ?? mesa.membros[0]?.nome ?? 'Mestre'} →{' '}
                        {selected.kind === 'MEMBRO' ? selected.membro.nome : selected.combatente.nome})
                      </span>
                      <select
                        aria-label="Preset de ataque"
                        className="rounded border bg-background px-1.5 py-0.5 text-[11px] font-normal"
                        value=""
                        onChange={(e) => {
                          const p = ATAQUES_PRESETS.find((a) => a.nome === e.target.value)
                          if (p) {
                            setAtkNome(p.nome)
                            setAtkBonus(p.bonus)
                            setAtkFormula(p.formula)
                          }
                        }}
                      >
                        <option value="">Presets</option>
                        {ATAQUES_PRESETS.map((a) => (
                          <option key={a.nome} value={a.nome}>
                            {a.nome} (+{a.bonus} · {a.formula})
                          </option>
                        ))}
                      </select>
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <input
                        type="text"
                        className="min-w-28 flex-1 rounded border bg-background px-2 py-1 text-xs"
                        value={atkNome}
                        onChange={(e) => setAtkNome(e.target.value)}
                      />
                      <input
                        type="number"
                        className="w-14 rounded border bg-background px-2 py-1 text-xs"
                        value={atkBonus}
                        onChange={(e) => setAtkBonus(Number(e.target.value))}
                        title="Bônus de ataque"
                      />
                      <input
                        type="text"
                        className="w-20 rounded border bg-background px-2 py-1 text-xs"
                        value={atkFormula}
                        onChange={(e) => setAtkFormula(e.target.value)}
                        title="Fórmula de dano"
                      />
                      <Button type="submit" size="sm">
                        Rolar Ataque
                      </Button>
                    </div>
                  </form>
                )}

                {/* Quick Damage / Heal / Temp HP */}
                {isMestre && (
                  <form onSubmit={handleArbitrario} className="flex flex-wrap items-center gap-1.5 border-t pt-2.5">
                    <select
                      className="rounded border bg-background px-2 py-1 text-xs"
                      value={acaoTipo}
                      onChange={(e) => setAcaoTipo(e.target.value as 'dano' | 'cura' | 'hpTemp')}
                    >
                      <option value="dano">Dano</option>
                      <option value="cura">Cura</option>
                      <option value="hpTemp">HP Temp</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      className="w-14 rounded border bg-background px-2 py-1 text-xs"
                      value={acaoValor}
                      onChange={(e) => setAcaoValor(Number(e.target.value))}
                    />
                    <input
                      type="text"
                      placeholder="motivo..."
                      className="min-w-24 flex-1 rounded border bg-background px-2 py-1 text-xs"
                      value={acaoMotivo}
                      onChange={(e) => setAcaoMotivo(e.target.value)}
                    />
                    <Button type="submit" size="sm" variant="outline">
                      Aplicar
                    </Button>
                  </form>
                )}

                {/* Loadout & Spells */}
                {selected.kind === 'MEMBRO' && (
                  <div className="flex flex-col gap-1 border-t pt-2.5 text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <Backpack className="size-3.5 text-amber-500" />
                      Arsenal: {selected.membro.itens?.length ?? 0} itens · {selected.membro.magias?.length ?? 0} magias
                    </span>
                    {selected.membro.equipamentoTexto && (
                      <span>
                        <strong>Equipamento:</strong> {selected.membro.equipamentoTexto}
                      </span>
                    )}
                    {(selected.membro.itens?.length ?? 0) > 0 && (
                      <span>
                        <strong>Itens:</strong> {selected.membro.itens!.map((i) => i.nome).join(', ')}
                      </span>
                    )}
                    {(selected.membro.magias?.length ?? 0) > 0 && (
                      <span className="flex items-center gap-1">
                        <Wand2 className="size-3 text-purple-400" />
                        <strong>Magias:</strong> {selected.membro.magias!.map((mg) => `${mg.nome} (${mg.nivel}º)`).join(', ')}
                      </span>
                    )}
                  </div>
                )}
                  </>
                )}

                {/* TAB INVENTÁRIO */}
                {selected.kind === 'MEMBRO' && inspectorTab === 'inventario' && (
                  <div className="flex flex-col gap-2.5">
                    {(selected.membro.inventario ?? []).length === 0 ? (
                      <p className="text-muted-foreground">Nenhum item no inventário ainda.</p>
                    ) : (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {(selected.membro.inventario ?? []).map((it) => {
                          const preset = ITENS_PRESETS.find(
                            (p) => p.nome.toLowerCase() === it.nome.toLowerCase(),
                          )
                          return (
                            <ItemMagiaCard
                              key={it.id}
                              compact
                              kind="ITEM"
                              name={it.nome}
                              rarity={preset?.raridade ?? null}
                              subtitle={[it.tipo, preset?.raridade].filter(Boolean).join(' · ')}
                              description={it.notas ?? preset?.detalhes ?? 'Item na mochila do aventureiro.'}
                              onRollDamage={(outcome) => {
                                setAcaoValor(outcome.total)
                                setAcaoMotivo(it.nome)
                                setAviso(
                                  `${selected.membro.nome} rolou ${outcome.total} (${outcome.formula}) com ${it.nome}!`,
                                )
                              }}
                              badges={
                                <>
                                  <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-semibold">
                                    ×{it.quantidade}
                                  </span>
                                  {it.equipado && (
                                    <span className="inline-flex items-center gap-0.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                                      <Shield className="size-2.5" />
                                      Equipado
                                    </span>
                                  )}
                                  {it.sintonizado && (
                                    <span className="inline-flex items-center gap-0.5 rounded bg-purple-100 px-1.5 py-0.5 text-[10px] font-semibold text-purple-800 dark:bg-purple-950/60 dark:text-purple-300">
                                      <Sparkles className="size-2.5" />
                                      Sintonizado
                                    </span>
                                  )}
                                </>
                              }
                              footer={
                                <div className="flex w-full items-center justify-between gap-1 text-xs">
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      className="rounded border px-1.5 py-0.5"
                                      onClick={() =>
                                        runAction(() => updateMembroItem(mesa.id, it.id, { delta: -1 }))
                                      }
                                    >
                                      −
                                    </button>
                                    <span className="w-6 text-center font-semibold tabular-nums">
                                      {it.quantidade}
                                    </span>
                                    <button
                                      type="button"
                                      className="rounded border px-1.5 py-0.5"
                                      onClick={() =>
                                        runAction(() => updateMembroItem(mesa.id, it.id, { delta: 1 }))
                                      }
                                    >
                                      +
                                    </button>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      className="rounded border px-1.5 py-0.5"
                                      onClick={() =>
                                        runAction(() =>
                                          updateMembroItem(mesa.id, it.id, { equipado: !it.equipado }),
                                        )
                                      }
                                    >
                                      {it.equipado ? 'Desequipar' : 'Equipar'}
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Remover ${it.nome}`}
                                      className="px-1 text-destructive"
                                      onClick={() => runAction(() => deleteMembroItem(mesa.id, it.id))}
                                    >
                                      <Trash2 className="size-3.5" />
                                    </button>
                                  </div>
                                </div>
                              }
                            />
                          )
                        })}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Input
                        aria-label="Filtrar preset de item"
                        className="h-7 w-32 text-xs"
                        placeholder="Filtrar item..."
                        value={buscaItemPreset}
                        onChange={(e) => setBuscaItemPreset(e.target.value)}
                      />
                      <select
                        aria-label="Preset de item"
                        className="min-w-[180px] flex-1 rounded border bg-background px-2 py-1 text-xs"
                        value=""
                        onChange={(e) => {
                          const p = ITENS_PRESETS.find((it) => it.nome === e.target.value)
                          if (p) {
                            const mId = selected.membro.id
                            runAction(() =>
                              addMembroItem(mesa.id, {
                                membroId: mId,
                                nome: p.nome,
                                tipo: p.tipo,
                                quantidade: p.quantidade,
                              }),
                            )
                          }
                        }}
                      >
                        {(() => {
                          const fq = buscaItemPreset.trim().toLowerCase()
                          const filtered = fq
                            ? ITENS_PRESETS.filter(
                                (it) =>
                                  it.nome.toLowerCase().includes(fq) ||
                                  it.tipo.toLowerCase().includes(fq) ||
                                  (it.fonte ?? '').toLowerCase().includes(fq),
                              )
                            : ITENS_PRESETS
                          return (
                            <>
                              <option value="">+ Preset rápido de item ({filtered.length})</option>
                              {filtered.slice(0, 60).map((it) => (
                                <option key={it.nome} value={it.nome}>
                                  {it.nome} ({it.tipo} ×{it.quantidade})
                                </option>
                              ))}
                            </>
                          )
                        })()}
                      </select>
                    </div>

                    <form
                      className="flex flex-wrap items-center gap-1.5 border-t pt-2.5"
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (!itemNome.trim()) return
                        const mId = selected.membro.id
                        runAction(() =>
                          addMembroItem(mesa.id, {
                            membroId: mId,
                            nome: itemNome.trim(),
                            tipo: itemTipo.trim() || 'Item',
                            quantidade: Math.max(1, itemQtd || 1),
                          }),
                        )
                        setItemNome('')
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Nome do item (ex.: Poção de Cura)"
                        className="min-w-36 flex-1 rounded border bg-background px-2 py-1 text-xs"
                        value={itemNome}
                        onChange={(e) => setItemNome(e.target.value)}
                      />
                      <select
                        className="rounded border bg-background px-2 py-1 text-xs"
                        value={itemTipo}
                        onChange={(e) => setItemTipo(e.target.value)}
                      >
                        <option value="Arma">Arma</option>
                        <option value="Armadura">Armadura</option>
                        <option value="Poção">Poção</option>
                        <option value="Item">Item</option>
                      </select>
                      <input
                        type="number"
                        min={1}
                        max={999}
                        className="w-14 rounded border bg-background px-2 py-1 text-xs"
                        value={itemQtd}
                        onChange={(e) => setItemQtd(Number(e.target.value))}
                      />
                      <Button type="submit" size="sm">
                        Adicionar Item
                      </Button>
                    </form>
                  </div>
                )}

                {/* TAB GRIMÓRIO */}
                {selected.kind === 'MEMBRO' && inspectorTab === 'grimorio' && (
                  <div className="flex flex-col gap-2.5">
                    {(selected.membro.grimorio ?? []).length === 0 ? (
                      <p className="text-muted-foreground">Nenhuma magia no grimório ainda.</p>
                    ) : (
                      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                        {(selected.membro.grimorio ?? []).map((mg) => {
                          const det = MAGIAS_DETALHES[mg.nome]
                          return (
                            <ItemMagiaCard
                              key={mg.id}
                              compact
                              kind="MAGIA"
                              name={mg.nome}
                              level={mg.nivel}
                              damage={det?.danoOuCura ?? null}
                              subtitle={`${mg.nivel === 0 ? 'Truque' : `${mg.nivel}º`} · ${mg.escola}`}
                              description={
                                mg.descricao ??
                                det?.descricao ??
                                (mg.alcance ? `Alcance: ${mg.alcance}` : 'Magia preparada no grimório.')
                              }
                              onRollDamage={(outcome) => {
                                setAcaoValor(outcome.total)
                                setAcaoMotivo(mg.nome)
                                setAviso(
                                  `${selected.membro.nome} rolou ${outcome.total} (${outcome.formula}) em ${mg.nome}!`,
                                )
                              }}
                              badges={
                                mg.preparada ? (
                                  <span className="rounded bg-sky-100 px-1.5 py-0.5 text-[10px] font-semibold text-sky-800 dark:bg-sky-950/60 dark:text-sky-200">
                                    Preparada
                                  </span>
                                ) : undefined
                              }
                              footer={
                                <div className="flex w-full items-center justify-between gap-1 text-xs">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() =>
                                      runAction(() => updateMembroMagia(mesa.id, mg.id, { lancar: true }))
                                    }
                                  >
                                    <Sparkles className="size-3" />
                                    Lançar
                                  </Button>
                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      className="rounded border px-1.5 py-0.5"
                                      onClick={() =>
                                        runAction(() =>
                                          updateMembroMagia(mesa.id, mg.id, { preparada: !mg.preparada }),
                                        )
                                      }
                                    >
                                      {mg.preparada ? 'Despreparar' : 'Preparar'}
                                    </button>
                                    <button
                                      type="button"
                                      aria-label={`Remover ${mg.nome}`}
                                      className="px-1 text-destructive"
                                      onClick={() => runAction(() => deleteMembroMagia(mesa.id, mg.id))}
                                    >
                                      <Trash2 className="size-3.5" />
                                    </button>
                                  </div>
                                </div>
                              }
                            />
                          )
                        })}
                      </div>
                    )}

                    <div className="flex flex-wrap items-center gap-1.5">
                      <Input
                        aria-label="Filtrar preset de magia"
                        className="h-7 w-32 text-xs"
                        placeholder="Filtrar magia..."
                        value={buscaMagiaPreset}
                        onChange={(e) => setBuscaMagiaPreset(e.target.value)}
                      />
                      <select
                        aria-label="Preset de magia"
                        className="min-w-[180px] flex-1 rounded border bg-background px-2 py-1 text-xs"
                        value=""
                        onChange={(e) => {
                          const p = MAGIAS_PRESETS.find((mg) => mg.nome === e.target.value)
                          if (p) {
                            const mId = selected.membro.id
                            runAction(() =>
                              addMembroMagia(mesa.id, {
                                membroId: mId,
                                nome: p.nome,
                                nivel: p.nivel,
                                escola: p.escola,
                              }),
                            )
                          }
                        }}
                      >
                        {(() => {
                          const fq = buscaMagiaPreset.trim().toLowerCase()
                          const filtered = fq
                            ? MAGIAS_PRESETS.filter(
                                (mg) =>
                                  mg.nome.toLowerCase().includes(fq) ||
                                  mg.escola.toLowerCase().includes(fq) ||
                                  (mg.classes ?? '').toLowerCase().includes(fq),
                              )
                            : MAGIAS_PRESETS
                          return (
                            <>
                              <option value="">+ Preset rápido de magia ({filtered.length})</option>
                              {filtered.slice(0, 60).map((mg) => (
                                <option key={mg.nome} value={mg.nome}>
                                  {mg.nome} ({mg.nivel === 0 ? 'Truque' : `${mg.nivel}º`} · {mg.escola})
                                </option>
                              ))}
                            </>
                          )
                        })()}
                      </select>
                    </div>

                    <form
                      className="flex flex-wrap items-center gap-1.5 border-t pt-2.5"
                      onSubmit={(e) => {
                        e.preventDefault()
                        if (!magiaNome.trim()) return
                        const mId = selected.membro.id
                        runAction(() =>
                          addMembroMagia(mesa.id, {
                            membroId: mId,
                            nome: magiaNome.trim(),
                            nivel: magiaNivel,
                            escola: magiaEscola,
                          }),
                        )
                        setMagiaNome('')
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Nome da magia (ex.: Bola de Fogo)"
                        className="min-w-36 flex-1 rounded border bg-background px-2 py-1 text-xs"
                        value={magiaNome}
                        onChange={(e) => setMagiaNome(e.target.value)}
                      />
                      <select
                        aria-label="Nível da magia"
                        className="rounded border bg-background px-2 py-1 text-xs"
                        value={magiaNivel}
                        onChange={(e) => setMagiaNivel(Number(e.target.value))}
                      >
                        <option value={0}>Truque</option>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                          <option key={n} value={n}>
                            {n}º círculo
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label="Escola da magia"
                        className="rounded border bg-background px-2 py-1 text-xs"
                        value={magiaEscola}
                        onChange={(e) => setMagiaEscola(e.target.value)}
                      >
                        {['Abjuração', 'Adivinhação', 'Conjuração', 'Encantamento', 'Evocação', 'Ilusão', 'Necromancia', 'Transmutação'].map(
                          (esc) => (
                            <option key={esc} value={esc}>
                              {esc}
                            </option>
                          ),
                        )}
                      </select>
                      <Button type="submit" size="sm">
                        Adicionar Magia
                      </Button>
                    </form>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          <DiceRoller3D />

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                <ScrollText className="size-4 text-amber-500" />
                Log da Mesa
              </CardTitle>
            </CardHeader>
            <CardContent>
              {mesa.eventos.length === 0 ? (
                <p className="text-sm text-muted-foreground">Nenhum evento registrado.</p>
              ) : (
                <ul className="flex max-h-64 flex-col gap-1 overflow-y-auto text-xs">
                  {mesa.eventos.map((ev) => (
                    <li
                      key={ev.id}
                      className={
                        ev.tipo === 'dano'
                          ? 'text-destructive'
                          : ev.tipo === 'cura'
                            ? 'text-emerald-700'
                            : ev.tipo === 'alerta'
                              ? 'font-semibold text-amber-700'
                              : 'text-muted-foreground'
                      }
                    >
                      {ev.texto}
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {isMestre && (
        <MesaMapaManagerDialog
          open={mapaManagerOpen}
          onClose={() => setMapaManagerOpen(false)}
          mapas={mapas}
          mapaAtivo={mapaAtivo}
          pecasCatalogo={pecasCatalogo}
          onCreateMapa={async (input) => {
            await runAction(() => createMapa(mesa.id, input))
          }}
          onAtivarMapa={async (mapaId) => {
            await runAction(() => ativarMapa(mesa.id, mapaId))
          }}
          onDeleteMapa={async (mapaId) => {
            await runAction(() => deleteMapa(mesa.id, mapaId))
          }}
          onUpdateMapa={async (mapaId, input) => {
            await runAction(() => updateMapa(mesa.id, mapaId, input))
          }}
          onUploadImagem={async (mapaId, dataUrl) => {
            await runAction(() => uploadMapaImagem(mesa.id, mapaId, dataUrl))
          }}
          onUpsertPosicao={async (mapaId, combatenteId, input) => {
            await runAction(() => upsertMapaPosicao(mesa.id, mapaId, combatenteId, input))
          }}
          onRemovePosicao={async (mapaId, combatenteId) => {
            await runAction(() => removeMapaPosicao(mesa.id, mapaId, combatenteId))
          }}
        />
      )}

      {editingMemberToken && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Editar token de ${editingMemberToken.nome}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
          onClick={() => setEditingMemberToken(null)}
        >
          <Card
            className="max-h-[92vh] w-full max-w-5xl overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-2 border-b pb-3">
              <div>
                <CardTitle className="text-base font-bold">
                  Token do Personagem · {editingMemberToken.nome}
                </CardTitle>
                <p className="text-xs text-muted-foreground">
                  Personalize o bonequinho criado na ficha — ele aparecerá em pé no mapa tático para toda a mesa.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={async () => {
                    const target = editingMemberToken
                    setEditingMemberToken(null)
                    await runAction(() =>
                      updateMembroPixelAvatar(currentMesaId, target.membroId, target.draft),
                    )
                  }}
                >
                  Salvar na Ficha & Mapa
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  aria-label="Fechar editor de token"
                  onClick={() => setEditingMemberToken(null)}
                >
                  <X className="size-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <PixelCharacterBuilder
                value={editingMemberToken.draft}
                onChange={(next) =>
                  setEditingMemberToken((prev) => (prev ? { ...prev, draft: next } : null))
                }
              />
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
