import { useEffect, useRef, useState } from 'react'
import {
  Archive,
  CloudFog,
  DoorClosed,
  DoorOpen,
  Eraser,
  Eye,
  EyeOff,
  FileText,
  Flame,
  Grid3X3,
  Hand,
  Heart,
  LocateFixed,
  Map as MapIcon,
  Minus,
  Moon,
  Paintbrush,
  PawPrint,
  Plus,
  Radio,
  Ruler,
  Settings2,
  Shield,
  Skull,
  Sun,
  Trash2,
  User,
} from 'lucide-react'
import { PixelAvatarCanvas } from './pixel-avatar-canvas'
import { Button } from './ui/button'
import { CONDICOES_5E } from '@/data/compendio-5e'
import { DEFAULT_CHARACTER_BUILD, type CharacterBuild } from '@/data/pixel-creator-assets'
import { findMapaPreset, MAPAS_PRESETS } from '@/data/mapas-presets'
import { fetchMapaCustomImageUrl } from '@/lib/mesa-ao-vivo-api'
import type {
  MapaAreaDto,
  MapaObjetoDto,
  MapaObjetoTipo,
  MapaPosicaoDto,
  MesaMapaDetalheDto,
  MesaMapaResumoDto,
} from '@/mesas/types'

export interface MapaPecaInfo {
  combatenteId: string
  entityKey: string
  nome: string
  tipo: 'MEMBRO' | 'FAMILIAR' | 'MONSTRO'
  hpAtual: number
  hpMax: number
  hpTemp?: number
  ca?: number | null
  condicoes?: string[]
  ownerUserId?: string
  pixelAvatar: Partial<CharacterBuild> | null
}

interface MesaMapaCanvasProps {
  mesaId: string
  mapa: MesaMapaDetalheDto | null
  mapas: MesaMapaResumoDto[]
  isMestre: boolean
  currentUserId?: string
  combatenteTurnoId?: string | null
  selectedEntityKey?: string
  pecasCatalogo: Map<string, MapaPecaInfo>
  onSelectEntity: (entityKey: string) => void
  onMovePeca: (combatenteId: string, col: number, row: number) => void
  onAtivarMapa?: (mapaId: string) => void
  onToggleGrid?: (visivel: boolean) => void
  onOpenManager?: () => void
  onQuickCreateDefaultMapa?: () => void
  onUpdateFog?: (input: {
    ativo?: boolean
    modo?: 'revelar' | 'ocultar' | 'cobrir_tudo' | 'revelar_tudo'
    celulas?: Array<{ col: number; row: number }>
  }) => void
  onPing?: (col: number, row: number) => void
  onCreateArea?: (input: {
    tipo: 'circulo' | 'cone' | 'linha' | 'cubo'
    origemCol: number
    origemRow: number
    alvoCol: number
    alvoRow: number
  }) => void
  onDeleteArea?: (areaId: string) => void
  onToggleEscuro?: (escuroAtivo: boolean) => void
  onCreateObjeto?: (input: { tipo: MapaObjetoTipo; col: number; row: number }) => void
  onUpdateObjeto?: (
    objetoId: string,
    input: { col?: number; row?: number; visivel?: boolean; aberto?: boolean },
  ) => void
  onDeleteObjeto?: (objetoId: string) => void
  onQuickHp?: (entityKey: string, tipo: 'dano' | 'cura', valor: number) => void
  onToggleCondicao?: (entityKey: string, condicao: string) => void
}

const CELL_PX = 48

function hpBarColor(hp: number, hpMax: number): string {
  const pct = Math.round((hp / Math.max(1, hpMax)) * 100)
  if (pct < 35) return 'bg-rose-500'
  if (pct < 65) return 'bg-amber-400'
  return 'bg-emerald-500'
}

function saudeTexto(hp: number, hpMax: number): string {
  if (hp <= 0) return 'Caído'
  const ratio = hp / Math.max(1, hpMax)
  if (ratio > 0.75) return 'Saudável'
  if (ratio > 0.35) return 'Ferido'
  return 'Crítico'
}

type AreaShape = 'circulo' | 'cone' | 'linha' | 'cubo'

function cellCenterPx(col: number, row: number): { x: number; y: number } {
  return { x: col * CELL_PX + CELL_PX / 2, y: row * CELL_PX + CELL_PX / 2 }
}

function isCellInArea(
  col: number,
  row: number,
  area: Pick<MapaAreaDto, 'tipo' | 'origemCol' | 'origemRow' | 'alvoCol' | 'alvoRow'>,
): boolean {
  const dx = area.alvoCol - area.origemCol
  const dy = area.alvoRow - area.origemRow
  const radius = Math.max(1, Math.hypot(dx, dy))

  if (area.tipo === 'circulo') {
    return Math.hypot(col - area.origemCol, row - area.origemRow) <= radius + 0.35
  }
  if (area.tipo === 'cubo') {
    const minC = Math.min(area.origemCol, area.alvoCol)
    const maxC = Math.max(area.origemCol, area.alvoCol)
    const minR = Math.min(area.origemRow, area.alvoRow)
    const maxR = Math.max(area.origemRow, area.alvoRow)
    return col >= minC && col <= maxC && row >= minR && row <= maxR
  }
  if (area.tipo === 'cone') {
    const dist = Math.hypot(col - area.origemCol, row - area.origemRow)
    if (dist > radius + 0.35) return false
    if (dist === 0) return true
    const aimAngle = Math.atan2(dy, dx)
    const cellAngle = Math.atan2(row - area.origemRow, col - area.origemCol)
    let diff = Math.abs(aimAngle - cellAngle)
    if (diff > Math.PI) diff = 2 * Math.PI - diff
    return diff <= Math.PI / 6 + 0.12 // cone ~60 graus (5e)
  }
  // linha: distância perpendicular ao segmento
  const lenSq = dx * dx + dy * dy
  if (lenSq === 0) return col === area.origemCol && row === area.origemRow
  const t = Math.max(0, Math.min(1, ((col - area.origemCol) * dx + (row - area.origemRow) * dy) / lenSq))
  const projC = area.origemCol + t * dx
  const projR = area.origemRow + t * dy
  return Math.hypot(col - projC, row - projR) <= 0.65
}

function renderAreaSvg(
  area: Pick<MapaAreaDto, 'tipo' | 'origemCol' | 'origemRow' | 'alvoCol' | 'alvoRow' | 'cor'>,
  key: string,
  escalaMetros: number,
) {
  const o = cellCenterPx(area.origemCol, area.origemRow)
  const a = cellCenterPx(area.alvoCol, area.alvoRow)
  const dx = a.x - o.x
  const dy = a.y - o.y
  const distPx = Math.max(CELL_PX * 0.6, Math.hypot(dx, dy))
  const distSquares = Math.max(1, Math.round(Math.hypot(area.alvoCol - area.origemCol, area.alvoRow - area.origemRow)))
  const metersLabel = `${(distSquares * escalaMetros).toFixed(1).replace('.', ',')}m`

  if (area.tipo === 'circulo') {
    return (
      <g key={key}>
        <circle
          cx={o.x}
          cy={o.y}
          r={distPx}
          fill={area.cor}
          fillOpacity={0.22}
          stroke={area.cor}
          strokeWidth={2.5}
          strokeDasharray="6 4"
        />
        <text x={o.x} y={o.y - 6} textAnchor="middle" fill="#fff" fontSize={11} fontWeight="bold">
          Raio {metersLabel}
        </text>
      </g>
    )
  }

  if (area.tipo === 'cubo') {
    const x = Math.min(area.origemCol, area.alvoCol) * CELL_PX
    const y = Math.min(area.origemRow, area.alvoRow) * CELL_PX
    const w = (Math.abs(area.alvoCol - area.origemCol) + 1) * CELL_PX
    const h = (Math.abs(area.alvoRow - area.origemRow) + 1) * CELL_PX
    return (
      <g key={key}>
        <rect
          x={x}
          y={y}
          width={w}
          height={h}
          fill={area.cor}
          fillOpacity={0.22}
          stroke={area.cor}
          strokeWidth={2.5}
          strokeDasharray="6 4"
        />
        <text x={x + w / 2} y={y + 14} textAnchor="middle" fill="#fff" fontSize={11} fontWeight="bold">
          Cubo {metersLabel}
        </text>
      </g>
    )
  }

  if (area.tipo === 'cone') {
    const angle = Math.atan2(dy, dx)
    const spread = Math.PI / 6
    const p1x = o.x + Math.cos(angle - spread) * distPx
    const p1y = o.y + Math.sin(angle - spread) * distPx
    const p2x = o.x + Math.cos(angle + spread) * distPx
    const p2y = o.y + Math.sin(angle + spread) * distPx
    return (
      <g key={key}>
        <path
          d={`M ${o.x} ${o.y} L ${p1x} ${p1y} A ${distPx} ${distPx} 0 0 1 ${p2x} ${p2y} Z`}
          fill={area.cor}
          fillOpacity={0.24}
          stroke={area.cor}
          strokeWidth={2.5}
        />
        <text x={a.x} y={a.y - 8} textAnchor="middle" fill="#fff" fontSize={11} fontWeight="bold">
          Cone {metersLabel}
        </text>
      </g>
    )
  }

  // linha
  return (
    <g key={key}>
      <line
        x1={o.x}
        y1={o.y}
        x2={a.x}
        y2={a.y}
        stroke={area.cor}
        strokeOpacity={0.35}
        strokeWidth={CELL_PX * 0.75}
        strokeLinecap="round"
      />
      <line
        x1={o.x}
        y1={o.y}
        x2={a.x}
        y2={a.y}
        stroke={area.cor}
        strokeWidth={2.5}
        strokeDasharray="6 4"
      />
      <text x={a.x} y={a.y - 10} textAnchor="middle" fill="#fff" fontSize={11} fontWeight="bold">
        Linha {metersLabel}
      </text>
    </g>
  )
}

const OBJETO_LABELS: Record<MapaObjetoTipo, string> = {
  porta: 'Porta',
  bau: 'Baú',
  armadilha: 'Armadilha',
  tocha: 'Tocha (Luz)',
  nota: 'Pista / Nota',
  portal: 'Portal',
}

const CONDICAO_STYLE_MAP: Record<string, { bg: string; ring: string; abbr: string }> = {
  Concentrando: { bg: 'bg-cyan-500', ring: 'ring-cyan-400', abbr: 'CON' },
  Envenenado: { bg: 'bg-lime-500', ring: 'ring-lime-400', abbr: 'ENV' },
  Atordoado: { bg: 'bg-amber-400', ring: 'ring-amber-300', abbr: 'ATO' },
  Paralisado: { bg: 'bg-yellow-500', ring: 'ring-yellow-400', abbr: 'PAR' },
  Amedrontado: { bg: 'bg-purple-500', ring: 'ring-purple-400', abbr: 'AME' },
  Enfeitiçado: { bg: 'bg-pink-500', ring: 'ring-pink-400', abbr: 'ENF' },
  Invisível: { bg: 'bg-sky-300', ring: 'ring-sky-200', abbr: 'INV' },
  Caído: { bg: 'bg-stone-500', ring: 'ring-stone-400', abbr: 'CAÍ' },
  Agarrado: { bg: 'bg-orange-500', ring: 'ring-orange-400', abbr: 'AGA' },
  Impedido: { bg: 'bg-orange-600', ring: 'ring-orange-500', abbr: 'IMP' },
  Cego: { bg: 'bg-slate-600', ring: 'ring-slate-400', abbr: 'CEG' },
  Surdo: { bg: 'bg-zinc-500', ring: 'ring-zinc-400', abbr: 'SUR' },
  Incapacitado: { bg: 'bg-rose-600', ring: 'ring-rose-500', abbr: 'INC' },
  Inconsciente: { bg: 'bg-rose-800', ring: 'ring-rose-600', abbr: 'DES' },
  Petrificado: { bg: 'bg-neutral-500', ring: 'ring-neutral-400', abbr: 'PET' },
}

function getCondicaoStyle(condicao: string): { bg: string; ring: string; abbr: string } {
  return (
    CONDICAO_STYLE_MAP[condicao] ?? {
      bg: 'bg-amber-500',
      ring: 'ring-amber-400',
      abbr: condicao.slice(0, 3).toUpperCase(),
    }
  )
}

const MONSTER_NUMBER_COLORS = [
  'bg-rose-500 text-white',
  'bg-amber-400 text-slate-950',
  'bg-sky-400 text-slate-950',
  'bg-emerald-400 text-slate-950',
  'bg-violet-400 text-slate-950',
  'bg-orange-400 text-slate-950',
]

function buildMonsterNumberBadges(
  posicoes: MapaPosicaoDto[],
  catalogo: Map<string, MapaPecaInfo>,
): Map<string, { num: number; colorClass: string }> {
  const result = new Map<string, { num: number; colorClass: string }>()
  const groups = new Map<string, Array<{ combatenteId: string; explicitNum: number | null }>>()

  for (const pos of posicoes) {
    const info = catalogo.get(pos.combatenteId)
    if (!info || info.tipo !== 'MONSTRO') continue
    const match = /^(.*?)\s*#(\d+)$/.exec(info.nome.trim())
    const baseName = (match ? match[1] : info.nome).trim().toLowerCase()
    const explicitNum = match ? Number(match[2]) : null
    const list = groups.get(baseName) ?? []
    list.push({ combatenteId: pos.combatenteId, explicitNum })
    groups.set(baseName, list)
  }

  for (const list of groups.values()) {
    if (list.length <= 1 && list[0]?.explicitNum === null) continue
    list.forEach((entry, idx) => {
      const num = entry.explicitNum ?? idx + 1
      const colorClass = MONSTER_NUMBER_COLORS[(num - 1) % MONSTER_NUMBER_COLORS.length]
      result.set(entry.combatenteId, { num, colorClass })
    })
  }

  return result
}

const OBJETO_PIXEL_SPRITES: Partial<Record<MapaObjetoTipo, string>> = {
  bau: '/pixel-creator/icons/icon_chest.png',
  armadilha: '/pixel-creator/icons/icon_skull.png',
  tocha: '/pixel-creator/icons/icon_staff_red.png',
  portal: '/pixel-creator/icons/icon_staff_green.png',
}

function renderObjetoIcon(obj: MapaObjetoDto) {
  const spriteSrc = OBJETO_PIXEL_SPRITES[obj.tipo]
  if (spriteSrc) {
    return (
      <img
        src={spriteSrc}
        alt={obj.nome}
        className={`size-6 object-contain drop-shadow ${
          obj.tipo === 'bau' && obj.aberto ? 'brightness-125' : ''
        }`}
        style={{ imageRendering: 'pixelated' }}
      />
    )
  }

  switch (obj.tipo) {
    case 'porta':
      return obj.aberto ? (
        <DoorOpen className="size-4 text-amber-300" />
      ) : (
        <DoorClosed className="size-4 text-amber-400" />
      )
    case 'nota':
      return <FileText className="size-4 text-sky-300" />
    default:
      return <Archive className="size-4 text-yellow-400" />
  }
}

export function MesaMapaCanvas({
  mesaId,
  mapa,
  mapas,
  isMestre,
  currentUserId,
  combatenteTurnoId,
  selectedEntityKey,
  pecasCatalogo,
  onSelectEntity,
  onMovePeca,
  onAtivarMapa,
  onToggleGrid,
  onOpenManager,
  onQuickCreateDefaultMapa,
  onUpdateFog,
  onPing,
  onCreateArea,
  onDeleteArea,
  onToggleEscuro,
  onCreateObjeto,
  onUpdateObjeto,
  onDeleteObjeto,
  onQuickHp,
  onToggleCondicao,
}: MesaMapaCanvasProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const boardRef = useRef<HTMLDivElement | null>(null)
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map())
  const pinchStartRef = useRef<{ dist: number; zoom: number } | null>(null)
  const wasPinchingRef = useRef<boolean>(false)
  const tapPendingRef = useRef<{ pointerId: number; x: number; y: number } | null>(null)

  const [zoom, setZoom] = useState<number>(0.85)
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [tool, setTool] = useState<
    'mover' | 'regua' | 'ping' | 'area' | 'fog_revelar' | 'fog_ocultar' | 'objeto'
  >('mover')
  const [areaShape, setAreaShape] = useState<AreaShape>('circulo')
  const [objetoTipo, setObjetoTipo] = useState<MapaObjetoTipo>('porta')
  const [selectedObjetoId, setSelectedObjetoId] = useState<string | null>(null)
  const [nowTs, setNowTs] = useState<number>(() => Date.now())
  const [loadedCustomBg, setLoadedCustomBg] = useState<{
    key: string
    url: string | null
  } | null>(null)

  const [draggingPeca, setDraggingPeca] = useState<{
    combatenteId: string
    tamanho: number
    startCol: number
    startRow: number
    hoverCol: number
    hoverRow: number
    moved: boolean
  } | null>(null)

  const [panning, setPanning] = useState<{
    startX: number
    startY: number
    originX: number
    originY: number
  } | null>(null)

  const [rulerDrag, setRulerDrag] = useState<{
    startCol: number
    startRow: number
    endCol: number
    endRow: number
  } | null>(null)

  const [areaDrag, setAreaDrag] = useState<{
    origemCol: number
    origemRow: number
    alvoCol: number
    alvoRow: number
  } | null>(null)

  const [fogBrushCells, setFogBrushCells] = useState<Array<{ col: number; row: number }> | null>(null)

  const pingTimestamp = mapa?.ultimoPing?.timestamp ?? null
  useEffect(() => {
    if (!pingTimestamp) return
    const syncId = window.setTimeout(() => setNowTs(Date.now()), 0)
    const hideId = window.setTimeout(() => setNowTs(Date.now()), 4600)
    return () => {
      window.clearTimeout(syncId)
      window.clearTimeout(hideId)
    }
  }, [pingTimestamp])

  const hasActiveMapa = Boolean(mapa)
  useEffect(() => {
    if (!hasActiveMapa) return
    function handleKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return

      const key = e.key.toLowerCase()
      if (key === 'm' || key === 'escape') {
        setTool('mover')
        setRulerDrag(null)
        setAreaDrag(null)
        setSelectedObjetoId(null)
      } else if (key === 'r') {
        setTool('regua')
      } else if (key === 'p' && onPing) {
        setTool('ping')
      } else if (key === 'a' && onCreateArea) {
        setTool('area')
      } else if (key === 'o' && isMestre && onCreateObjeto) {
        setTool('objeto')
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [hasActiveMapa, isMestre, onPing, onCreateArea, onCreateObjeto])

  const mapaId = mapa?.id ?? null
  const hasCustomImage = Boolean(mapa?.hasCustomImage)
  const mapaUpdatedAt = mapa?.updatedAt ?? ''
  const customImageKey = mapaId && hasCustomImage ? `${mapaId}:${mapaUpdatedAt}` : null

  useEffect(() => {
    if (!mapaId || !hasCustomImage || !customImageKey) {
      return
    }
    let cancelled = false
    fetchMapaCustomImageUrl(mesaId, mapaId, mapaUpdatedAt)
      .then((url) => {
        if (!cancelled) setLoadedCustomBg({ key: customImageKey, url })
      })
      .catch(() => {
        if (!cancelled) setLoadedCustomBg({ key: customImageKey, url: null })
      })
    return () => {
      cancelled = true
    }
  }, [mesaId, mapaId, hasCustomImage, mapaUpdatedAt, customImageKey])

  const customBgUrl =
    customImageKey && loadedCustomBg?.key === customImageKey ? loadedCustomBg.url : null
  const loadingBg = Boolean(customImageKey && loadedCustomBg?.key !== customImageKey)

  function canUserMove(info: MapaPecaInfo, pos: MapaPosicaoDto): boolean {
    if (isMestre) return true
    if (!pos.visivel) return false
    if (info.tipo === 'MONSTRO') return false
    if (!currentUserId || !info.ownerUserId) return false
    return info.ownerUserId === currentUserId
  }

  function pointerToCell(clientX: number, clientY: number, tamanho = 1): { col: number; row: number } | null {
    if (!mapa || !boardRef.current) return null
    const rect = boardRef.current.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return null
    const relX = (clientX - rect.left) / rect.width
    const relY = (clientY - rect.top) / rect.height
    const rawCol = Math.floor(relX * mapa.larguraCols)
    const rawRow = Math.floor(relY * mapa.alturaRows)
    const maxCol = Math.max(0, mapa.larguraCols - tamanho)
    const maxRow = Math.max(0, mapa.alturaRows - tamanho)
    return {
      col: Math.max(0, Math.min(maxCol, rawCol)),
      row: Math.max(0, Math.min(maxRow, rawRow)),
    }
  }

  function handleResetView() {
    setZoom(0.85)
    setPan({ x: 0, y: 0 })
  }

  if (!mapa) {
    return (
      <div className="flex min-h-[420px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border/80 bg-slate-950/5 p-6 text-center dark:bg-slate-950/40">
        <div className="flex size-12 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
          <MapIcon className="size-6" />
        </div>
        <div className="max-w-sm space-y-1">
          <h3 className="text-base font-semibold">Nenhum mapa ativo na mesa</h3>
          <p className="text-xs text-muted-foreground">
            {isMestre
              ? 'Escolha um preset tático pronto (taverna, masmorra, floresta, cripta...) ou envie sua própria imagem para posicionar os combatentes.'
              : 'Aguardando o Mestre ativar um mapa para esta cena.'}
          </p>
        </div>
        {isMestre && (
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            {onQuickCreateDefaultMapa && (
              <Button size="sm" onClick={onQuickCreateDefaultMapa}>
                <Plus className="size-3.5" />
                Abrir Taverna (Preset Rápido)
              </Button>
            )}
            {onOpenManager && (
              <Button size="sm" variant="outline" onClick={onOpenManager}>
                <Settings2 className="size-3.5" />
                Gerenciar Mapas & Upload
              </Button>
            )}
          </div>
        )}
      </div>
    )
  }

  const preset = findMapaPreset(mapa.presetId) ?? MAPAS_PRESETS[0]
  const backgroundUrl = mapa.hasCustomImage ? customBgUrl : preset.imageUrl
  const boardWidth = mapa.larguraCols * CELL_PX
  const boardHeight = mapa.alturaRows * CELL_PX

  const monsterBadges = buildMonsterNumberBadges(mapa.posicoes, pecasCatalogo)
  const imgScalePct = Math.round((mapa.imagemEscala ?? 1) * 100)
  const imgOffX = mapa.imagemOffsetX ?? 0
  const imgOffY = mapa.imagemOffsetY ?? 0

  const selectedPecaPos = (() => {
    if (!selectedEntityKey) return null
    for (const pos of mapa.posicoes) {
      const info = pecasCatalogo.get(pos.combatenteId)
      if (info && info.entityKey === selectedEntityKey && canUserMove(info, pos)) {
        return { pos, info }
      }
    }
    return null
  })()

  const selectedTokenInfo = (() => {
    if (!selectedEntityKey) return null
    for (const pos of mapa.posicoes) {
      const info = pecasCatalogo.get(pos.combatenteId)
      if (info && info.entityKey === selectedEntityKey) {
        return { pos, info }
      }
    }
    return null
  })()

  const rulerDistance = (() => {
    if (!rulerDrag) return null
    const dx = Math.abs(rulerDrag.endCol - rulerDrag.startCol)
    const dy = Math.abs(rulerDrag.endRow - rulerDrag.startRow)
    const squares = Math.max(dx, dy)
    const meters = (squares * mapa.escalaMetros).toFixed(1).replace('.', ',')
    return { squares, meters }
  })()

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-white/70 bg-white/80 shadow-[0_8px_30px_rgb(15,23,42,0.06)] backdrop-blur-md dark:border-white/10 dark:bg-slate-900/75">
      {/* Toolbar superior do Mapa */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/60 px-3 py-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
            <MapIcon className="size-3.5 text-amber-500" />
            {isMestre && mapas.length > 1 && onAtivarMapa ? (
              <select
                aria-label="Selecionar mapa ativo"
                className="rounded border bg-background px-2 py-0.5 text-xs font-semibold normal-case text-foreground"
                value={mapa.id}
                onChange={(e) => onAtivarMapa(e.target.value)}
              >
                {mapas.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome} ({m.larguraCols}×{m.alturaRows})
                  </option>
                ))}
              </select>
            ) : (
              <span className="font-semibold normal-case text-foreground">{mapa.nome}</span>
            )}
          </span>
          <span className="rounded bg-muted px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {mapa.larguraCols}×{mapa.alturaRows} · {String(mapa.escalaMetros).replace('.', ',')}m/quad.
          </span>
        </div>

        <div className="flex flex-nowrap items-center gap-1 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible sm:pb-0 [&>*]:shrink-0">
          <Button
            type="button"
            size="sm"
            variant={tool === 'mover' ? 'default' : 'outline'}
            className="h-7 px-2 text-xs"
            onClick={() => {
              setTool('mover')
              setRulerDrag(null)
            }}
            title="Modo Mover & Navegar (M)"
          >
            <Hand className="size-3" />
            Mover
          </Button>
          <Button
            type="button"
            size="sm"
            variant={tool === 'regua' ? 'default' : 'outline'}
            className="h-7 px-2 text-xs"
            onClick={() => setTool('regua')}
            title="Medir distância no grid (R)"
          >
            <Ruler className="size-3" />
            Régua
          </Button>
          {onPing && (
            <Button
              type="button"
              size="sm"
              variant={tool === 'ping' ? 'default' : 'outline'}
              className="h-7 px-2 text-xs"
              onClick={() => setTool('ping')}
              title="Sinalizar ponto no mapa para toda a mesa (P)"
            >
              <Radio className="size-3" />
              Ping
            </Button>
          )}
          {onCreateArea && (
            <div className="flex items-center gap-1">
              <Button
                type="button"
                size="sm"
                variant={tool === 'area' ? 'default' : 'outline'}
                className="h-7 px-2 text-xs"
                onClick={() => setTool('area')}
                title="Desenhar área de magia no mapa (A)"
              >
                <Flame className="size-3" />
                Área
              </Button>
              {tool === 'area' && (
                <select
                  aria-label="Formato da área de magia"
                  className="h-7 rounded border bg-background px-1.5 text-xs"
                  value={areaShape}
                  onChange={(e) => setAreaShape(e.target.value as AreaShape)}
                >
                  <option value="circulo">Círculo</option>
                  <option value="cone">Cone</option>
                  <option value="linha">Linha</option>
                  <option value="cubo">Cubo</option>
                </select>
              )}
              {mapa.marcadoresArea.length > 0 && onDeleteArea && (
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="h-7 px-1.5 text-xs text-rose-500"
                  title="Limpar marcadores de área"
                  aria-label="Limpar áreas"
                  onClick={() => onDeleteArea('all')}
                >
                  <Trash2 className="size-3" />
                </Button>
              )}
            </div>
          )}

          {isMestre && onUpdateFog && (
            <div className="flex items-center gap-1 border-l border-border/60 pl-1">
              <Button
                type="button"
                size="sm"
                variant={mapa.fogAtivo ? 'secondary' : 'outline'}
                className="h-7 px-2 text-xs"
                title={mapa.fogAtivo ? 'Desativar Névoa de Guerra' : 'Ativar Névoa de Guerra'}
                onClick={() => onUpdateFog({ ativo: !mapa.fogAtivo })}
              >
                <CloudFog className="size-3.5" />
                Névoa
              </Button>
              {mapa.fogAtivo && (
                <>
                  <Button
                    type="button"
                    size="sm"
                    variant={tool === 'fog_revelar' ? 'default' : 'outline'}
                    className="h-7 px-2 text-xs"
                    title="Pincel: arraste para revelar áreas"
                    onClick={() => setTool('fog_revelar')}
                  >
                    <Eraser className="size-3" />
                    Revelar
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={tool === 'fog_ocultar' ? 'default' : 'outline'}
                    className="h-7 px-2 text-xs"
                    title="Pincel: arraste para cobrir com névoa"
                    onClick={() => setTool('fog_ocultar')}
                  >
                    <Paintbrush className="size-3" />
                    Cobrir
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-1.5 text-[11px]"
                    title="Cobrir todo o mapa com névoa"
                    onClick={() => onUpdateFog({ modo: 'cobrir_tudo' })}
                  >
                    Cobrir tudo
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-1.5 text-[11px]"
                    title="Revelar todo o mapa"
                    onClick={() => onUpdateFog({ modo: 'revelar_tudo' })}
                  >
                    Revelar tudo
                  </Button>
                </>
              )}
            </div>
          )}

          {isMestre && onToggleEscuro && (
            <Button
              type="button"
              size="sm"
              variant={mapa.escuroAtivo ? 'secondary' : 'outline'}
              className="h-7 px-2 text-xs"
              title="Ativar/desativar escuridão dinâmica (tochas e visão dos aliados)"
              onClick={() => onToggleEscuro(!mapa.escuroAtivo)}
            >
              {mapa.escuroAtivo ? <Moon className="size-3.5" /> : <Sun className="size-3.5" />}
              Escuro
            </Button>
          )}

          {isMestre && onCreateObjeto && (
            <div className="flex items-center gap-1">
              <Button
                type="button"
                size="sm"
                variant={tool === 'objeto' ? 'default' : 'outline'}
                className="h-7 px-2 text-xs"
                title="Posicionar objeto de cenário no mapa (porta, baú, armadilha, tocha...)"
                onClick={() => setTool('objeto')}
              >
                <DoorClosed className="size-3" />
                Objeto
              </Button>
              {tool === 'objeto' && (
                <select
                  aria-label="Tipo de objeto de cenário"
                  className="h-7 rounded border bg-background px-1.5 text-xs"
                  value={objetoTipo}
                  onChange={(e) => setObjetoTipo(e.target.value as MapaObjetoTipo)}
                >
                  {(Object.keys(OBJETO_LABELS) as MapaObjetoTipo[]).map((t) => (
                    <option key={t} value={t}>
                      {OBJETO_LABELS[t]}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )}

          <div
            className="mx-0.5 flex items-center rounded-md border bg-background/70"
            onPointerDown={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              aria-label="Diminuir zoom"
              className="min-h-8 min-w-8 px-2 py-1 text-xs hover:bg-muted sm:min-h-0 sm:min-w-0 sm:px-1.5"
              onClick={() => setZoom((z) => Math.max(0.25, Number((z - 0.15).toFixed(2))))}
            >
              <Minus className="mx-auto size-3" />
            </button>
            <button
              type="button"
              aria-label="Resetar câmera"
              title="Centralizar câmera"
              className="min-h-8 px-2 py-0.5 text-[11px] font-medium tabular-nums hover:bg-muted sm:min-h-0 sm:px-1.5"
              onClick={handleResetView}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              aria-label="Aumentar zoom"
              className="min-h-8 min-w-8 px-2 py-1 text-xs hover:bg-muted sm:min-h-0 sm:min-w-0 sm:px-1.5"
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
            >
              <Plus className="mx-auto size-3" />
            </button>
          </div>

          <Button
            type="button"
            size="sm"
            variant="ghost"
            className="h-7 px-1.5 text-xs"
            title="Centralizar mapa"
            onClick={handleResetView}
          >
            <LocateFixed className="size-3.5" />
          </Button>

          {isMestre && onToggleGrid && (
            <Button
              type="button"
              size="sm"
              variant={mapa.gridVisivel ? 'secondary' : 'ghost'}
              className="h-7 px-2 text-xs"
              title="Mostrar ou ocultar grade"
              onClick={() => onToggleGrid(!mapa.gridVisivel)}
            >
              <Grid3X3 className="size-3.5" />
            </Button>
          )}

          {isMestre && onOpenManager && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="h-7 px-2 text-xs"
              onClick={onOpenManager}
            >
              <Settings2 className="size-3.5" />
              Cenas & Upload
            </Button>
          )}
        </div>
      </div>

      {/* Viewport Interativo */}
      <div
        ref={viewportRef}
        data-testid="mapa-viewport"
        className={`relative flex h-[56dvh] min-h-[340px] w-full touch-none select-none items-center justify-center overflow-hidden bg-slate-950/90 xl:h-[560px] ${
          tool === 'regua' ||
          tool === 'ping' ||
          tool === 'area' ||
          tool === 'fog_revelar' ||
          tool === 'fog_ocultar' ||
          tool === 'objeto'
            ? 'cursor-crosshair'
            : panning
              ? 'cursor-grabbing'
              : 'cursor-grab'
        }`}
        onWheel={(e) => {
          if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > 0) {
            e.preventDefault()
            const delta = e.deltaY < 0 ? 0.1 : -0.1
            setZoom((z) => Math.max(0.25, Math.min(2.2, Number((z + delta).toFixed(2)))))
          }
        }}
        onPointerDown={(e) => {
          activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
          if (activePointersRef.current.size >= 2) {
            const pts = Array.from(activePointersRef.current.values())
            const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)
            pinchStartRef.current = { dist: Math.max(1, dist), zoom }
            wasPinchingRef.current = true
            tapPendingRef.current = null
            setPanning(null)
            setDraggingPeca(null)
            setRulerDrag(null)
            setAreaDrag(null)
            setFogBrushCells(null)
            return
          }

          wasPinchingRef.current = false
          if (selectedObjetoId) setSelectedObjetoId(null)

          if ((tool === 'objeto' && isMestre && onCreateObjeto) || (tool === 'ping' && onPing)) {
            tapPendingRef.current = { pointerId: e.pointerId, x: e.clientX, y: e.clientY }
            return
          }

          if (tool === 'area' && onCreateArea) {
            const cell = pointerToCell(e.clientX, e.clientY, 1)
            if (cell) {
              setAreaDrag({
                origemCol: cell.col,
                origemRow: cell.row,
                alvoCol: cell.col,
                alvoRow: cell.row,
              })
            }
            return
          }

          if ((tool === 'fog_revelar' || tool === 'fog_ocultar') && isMestre && onUpdateFog) {
            const cell = pointerToCell(e.clientX, e.clientY, 1)
            if (cell) setFogBrushCells([cell])
            return
          }

          if (tool === 'regua') {
            const cell = pointerToCell(e.clientX, e.clientY, 1)
            if (cell) {
              setRulerDrag({
                startCol: cell.col,
                startRow: cell.row,
                endCol: cell.col,
                endRow: cell.row,
              })
            }
            return
          }

          if (e.altKey && selectedPecaPos) {
            const cell = pointerToCell(e.clientX, e.clientY, selectedPecaPos.pos.tamanho)
            if (cell) {
              onMovePeca(selectedPecaPos.pos.combatenteId, cell.col, cell.row)
            }
            return
          }

          setPanning({
            startX: e.clientX,
            startY: e.clientY,
            originX: pan.x,
            originY: pan.y,
          })
        }}
        onPointerMove={(e) => {
          if (activePointersRef.current.has(e.pointerId)) {
            activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
          }
          if (activePointersRef.current.size >= 2 && pinchStartRef.current) {
            const pts = Array.from(activePointersRef.current.values())
            const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y)
            const ratio = dist / pinchStartRef.current.dist
            const nextZoom = Math.max(
              0.25,
              Math.min(2.2, Number((pinchStartRef.current.zoom * ratio).toFixed(2))),
            )
            setZoom(nextZoom)
            return
          }

          if (draggingPeca) {
            const cell = pointerToCell(e.clientX, e.clientY, draggingPeca.tamanho)
            if (cell && (cell.col !== draggingPeca.hoverCol || cell.row !== draggingPeca.hoverRow)) {
              setDraggingPeca((prev) =>
                prev
                  ? {
                      ...prev,
                      hoverCol: cell.col,
                      hoverRow: cell.row,
                      moved: prev.moved || cell.col !== prev.startCol || cell.row !== prev.startRow,
                    }
                  : null,
              )
            }
            return
          }
          if (areaDrag) {
            const cell = pointerToCell(e.clientX, e.clientY, 1)
            if (cell) {
              setAreaDrag((prev) => (prev ? { ...prev, alvoCol: cell.col, alvoRow: cell.row } : null))
            }
            return
          }
          if (fogBrushCells) {
            const cell = pointerToCell(e.clientX, e.clientY, 1)
            if (cell && !fogBrushCells.some((c) => c.col === cell.col && c.row === cell.row)) {
              setFogBrushCells((prev) => (prev ? [...prev, cell] : [cell]))
            }
            return
          }
          if (rulerDrag) {
            const cell = pointerToCell(e.clientX, e.clientY, 1)
            if (cell) {
              setRulerDrag((prev) => (prev ? { ...prev, endCol: cell.col, endRow: cell.row } : null))
            }
            return
          }
          if (panning) {
            setPan({
              x: panning.originX + (e.clientX - panning.startX),
              y: panning.originY + (e.clientY - panning.startY),
            })
          }
        }}
        onPointerUp={(e) => {
          activePointersRef.current.delete(e.pointerId)
          if (activePointersRef.current.size < 2) {
            pinchStartRef.current = null
          }
          if (wasPinchingRef.current) {
            if (activePointersRef.current.size === 0) {
              wasPinchingRef.current = false
            }
            return
          }

          if (tapPendingRef.current && tapPendingRef.current.pointerId === e.pointerId) {
            const start = tapPendingRef.current
            tapPendingRef.current = null
            if (Math.hypot(e.clientX - start.x, e.clientY - start.y) < 10) {
              const cell = pointerToCell(e.clientX, e.clientY, 1)
              if (cell) {
                if (tool === 'objeto' && isMestre && onCreateObjeto) {
                  onCreateObjeto({ tipo: objetoTipo, col: cell.col, row: cell.row })
                } else if (tool === 'ping' && onPing) {
                  onPing(cell.col, cell.row)
                }
              }
            }
            return
          }

          if (draggingPeca) {
            const finalDrag = draggingPeca
            setDraggingPeca(null)
            if (
              finalDrag.moved &&
              (finalDrag.hoverCol !== finalDrag.startCol || finalDrag.hoverRow !== finalDrag.startRow)
            ) {
              onMovePeca(finalDrag.combatenteId, finalDrag.hoverCol, finalDrag.hoverRow)
            }
            return
          }
          if (areaDrag && onCreateArea) {
            const finalArea = areaDrag
            setAreaDrag(null)
            onCreateArea({
              tipo: areaShape,
              origemCol: finalArea.origemCol,
              origemRow: finalArea.origemRow,
              alvoCol: finalArea.alvoCol,
              alvoRow: finalArea.alvoRow,
            })
            return
          }
          if (fogBrushCells && onUpdateFog) {
            const cells = fogBrushCells
            const modo = tool === 'fog_revelar' ? 'revelar' : 'ocultar'
            setFogBrushCells(null)
            onUpdateFog({ modo, celulas: cells })
            return
          }
          if (rulerDrag) {
            setRulerDrag(null)
          }
          if (panning) {
            setPanning(null)
          }
        }}
        onPointerCancel={(e) => {
          activePointersRef.current.delete(e.pointerId)
          if (activePointersRef.current.size < 2) {
            pinchStartRef.current = null
          }
          if (activePointersRef.current.size === 0) {
            wasPinchingRef.current = false
          }
          tapPendingRef.current = null
          setPanning(null)
          setDraggingPeca(null)
          setRulerDrag(null)
          setAreaDrag(null)
          setFogBrushCells(null)
        }}
        onPointerLeave={(e) => {
          activePointersRef.current.delete(e.pointerId)
          if (activePointersRef.current.size < 2) {
            pinchStartRef.current = null
          }
          if (panning) setPanning(null)
        }}
      >
        {loadingBg && (
          <div className="pointer-events-none absolute top-3 left-3 z-20 rounded bg-slate-900/80 px-2.5 py-1 text-xs text-slate-200">
            Carregando imagem do mapa...
          </div>
        )}

        {/* HUD de Status do Token selecionado (estilo Owlbear Rodeo) */}
        {selectedTokenInfo && (
          <div
            data-testid="mapa-token-status-hud"
            onPointerDown={(e) => e.stopPropagation()}
            className="absolute top-2.5 left-2.5 z-45 flex max-w-[280px] flex-col gap-1.5 rounded-lg border border-white/15 bg-slate-950/90 p-2 text-xs text-slate-100 shadow-xl backdrop-blur-md"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-bold">{selectedTokenInfo.info.nome}</span>
              <div className="flex shrink-0 items-center gap-1">
                {(selectedTokenInfo.info.tipo !== 'MONSTRO' || isMestre) &&
                  selectedTokenInfo.info.ca !== null &&
                  selectedTokenInfo.info.ca !== undefined && (
                    <span className="inline-flex items-center gap-0.5 rounded bg-sky-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-sky-300">
                      <Shield className="size-2.5" />
                      {selectedTokenInfo.info.ca}
                    </span>
                  )}
                <span className="inline-flex items-center gap-0.5 rounded bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-rose-300 tabular-nums">
                  <Heart className="size-2.5" />
                  {selectedTokenInfo.info.tipo === 'MONSTRO' && !isMestre
                    ? saudeTexto(selectedTokenInfo.info.hpAtual, selectedTokenInfo.info.hpMax)
                    : `${selectedTokenInfo.info.hpAtual}/${selectedTokenInfo.info.hpMax}`}
                </span>
                {(selectedTokenInfo.info.hpTemp ?? 0) > 0 &&
                  (selectedTokenInfo.info.tipo !== 'MONSTRO' || isMestre) && (
                    <span className="rounded bg-cyan-500/20 px-1 py-0.5 text-[10px] font-semibold text-cyan-200 tabular-nums">
                      +{selectedTokenInfo.info.hpTemp}
                    </span>
                  )}
              </div>
            </div>

            {(selectedTokenInfo.info.condicoes ?? []).length > 0 && (
              <div className="flex flex-wrap gap-1">
                {(selectedTokenInfo.info.condicoes ?? []).map((cond) => {
                  const st = getCondicaoStyle(cond)
                  return isMestre && onToggleCondicao ? (
                    <button
                      key={cond}
                      type="button"
                      title={`Remover ${cond}`}
                      onClick={() => onToggleCondicao(selectedTokenInfo.info.entityKey, cond)}
                      className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-semibold text-slate-950 ${st.bg}`}
                    >
                      {cond} ×
                    </button>
                  ) : (
                    <span
                      key={cond}
                      className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold text-slate-950 ${st.bg}`}
                    >
                      {cond}
                    </span>
                  )
                })}
              </div>
            )}

            {isMestre && (onQuickHp || onToggleCondicao) && (
              <div className="flex flex-wrap items-center gap-1 border-t border-white/10 pt-1.5">
                {onQuickHp && (
                  <>
                    <button
                      type="button"
                      onClick={() => onQuickHp(selectedTokenInfo.info.entityKey, 'dano', 5)}
                      className="rounded border border-rose-500/40 bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-rose-200 hover:bg-rose-500/30"
                    >
                      −5 PV
                    </button>
                    <button
                      type="button"
                      onClick={() => onQuickHp(selectedTokenInfo.info.entityKey, 'cura', 5)}
                      className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/30"
                    >
                      +5 PV
                    </button>
                  </>
                )}
                {onToggleCondicao && (
                  <select
                    aria-label="Status rápido do token"
                    className="ml-auto rounded border border-white/15 bg-slate-900 px-1.5 py-0.5 text-[10px] text-slate-100"
                    value=""
                    onChange={(e) => {
                      if (!e.target.value) return
                      onToggleCondicao(selectedTokenInfo.info.entityKey, e.target.value)
                    }}
                  >
                    <option value="">+ Status</option>
                    {CONDICOES_5E.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </div>
        )}

        {/* Tabuleiro escalável */}
        <div
          ref={boardRef}
          data-testid="mapa-board"
          className="relative shrink-0 overflow-hidden rounded-md shadow-2xl ring-1 ring-white/15"
          style={{
            width: `${boardWidth}px`,
            height: `${boardHeight}px`,
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: 'center center',
            backgroundImage: backgroundUrl ? `url("${backgroundUrl}")` : undefined,
            backgroundSize: `${imgScalePct}% ${imgScalePct}%`,
            backgroundPosition: `calc(50% + ${imgOffX}px) calc(50% + ${imgOffY}px)`,
            backgroundRepeat: 'no-repeat',
            backgroundColor: '#1e293b',
          }}
        >
          {/* Camada da Grade */}
          {mapa.gridVisivel && (
            <div
              data-testid="mapa-grid-overlay"
              className="pointer-events-none absolute inset-0"
              style={{
                opacity: mapa.gridOpacidade,
                backgroundSize: `${CELL_PX}px ${CELL_PX}px`,
                backgroundImage:
                  'linear-gradient(to right, rgba(255,255,255,0.65) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.65) 1px, transparent 1px)',
              }}
            />
          )}

          {/* Preview fantasma durante drag */}
          {draggingPeca && (
            <div
              className="pointer-events-none absolute rounded-lg border-2 border-dashed border-sky-300 bg-sky-400/25 transition-all duration-75"
              style={{
                left: `${draggingPeca.hoverCol * CELL_PX}px`,
                top: `${draggingPeca.hoverRow * CELL_PX}px`,
                width: `${draggingPeca.tamanho * CELL_PX}px`,
                height: `${draggingPeca.tamanho * CELL_PX}px`,
              }}
            />
          )}

          {/* Marcadores de Área de Magia (salvos e preview ao vivo) */}
          {(mapa.marcadoresArea.length > 0 || areaDrag) && (
            <svg
              className="pointer-events-none absolute inset-0 z-15"
              width={boardWidth}
              height={boardHeight}
            >
              {mapa.marcadoresArea.map((area) =>
                renderAreaSvg(area, area.id, mapa.escalaMetros),
              )}
              {areaDrag &&
                renderAreaSvg(
                  {
                    tipo: areaShape,
                    origemCol: areaDrag.origemCol,
                    origemRow: areaDrag.origemRow,
                    alvoCol: areaDrag.alvoCol,
                    alvoRow: areaDrag.alvoRow,
                    cor: '#f97316',
                  },
                  'preview',
                  mapa.escalaMetros,
                )}
            </svg>
          )}

          {/* Linha de medição da Régua */}
          {rulerDrag && rulerDistance && (
            <svg
              className="pointer-events-none absolute inset-0 z-30"
              width={boardWidth}
              height={boardHeight}
            >
              <line
                x1={rulerDrag.startCol * CELL_PX + CELL_PX / 2}
                y1={rulerDrag.startRow * CELL_PX + CELL_PX / 2}
                x2={rulerDrag.endCol * CELL_PX + CELL_PX / 2}
                y2={rulerDrag.endRow * CELL_PX + CELL_PX / 2}
                stroke="#38bdf8"
                strokeWidth={3}
                strokeDasharray="8 5"
              />
              <circle
                cx={rulerDrag.startCol * CELL_PX + CELL_PX / 2}
                cy={rulerDrag.startRow * CELL_PX + CELL_PX / 2}
                r={5}
                fill="#38bdf8"
              />
              <circle
                cx={rulerDrag.endCol * CELL_PX + CELL_PX / 2}
                cy={rulerDrag.endRow * CELL_PX + CELL_PX / 2}
                r={6}
                fill="#facc15"
              />
            </svg>
          )}

          {rulerDrag && rulerDistance && (
            <div
              data-testid="mapa-ruler-badge"
              className="pointer-events-none absolute z-40 -translate-x-1/2 -translate-y-full rounded-md border border-sky-400/60 bg-slate-950/90 px-2 py-0.5 text-xs font-semibold whitespace-nowrap text-sky-200 shadow-lg"
              style={{
                left: `${rulerDrag.endCol * CELL_PX + CELL_PX / 2}px`,
                top: `${Math.max(24, rulerDrag.endRow * CELL_PX - 6)}px`,
              }}
            >
              {rulerDistance.squares} quad. · {rulerDistance.meters}m
            </div>
          )}

          {/* Peças dos Combatentes */}
          {mapa.posicoes.map((pos) => {
            const info = pecasCatalogo.get(pos.combatenteId)
            if (!info) return null

            const isBeingDragged = draggingPeca?.combatenteId === pos.combatenteId
            const displayCol = isBeingDragged ? draggingPeca.hoverCol : pos.col
            const displayRow = isBeingDragged ? draggingPeca.hoverRow : pos.row
            const movable = canUserMove(info, pos)
            const isSelected = selectedEntityKey === info.entityKey
            const isTurn = Boolean(combatenteTurnoId && combatenteTurnoId === pos.combatenteId)
            const isMonstro = info.tipo === 'MONSTRO'
            const isFamiliar = info.tipo === 'FAMILIAR'
            const isDown = info.hpAtual <= 0
            const pct = Math.max(0, Math.min(100, Math.round((info.hpAtual / Math.max(1, info.hpMax)) * 100)))
            const condicoes = info.condicoes ?? []
            const primaryCondStyle = condicoes.length > 0 ? getCondicaoStyle(condicoes[0]) : null

            const effectiveAvatar =
              info.pixelAvatar ?? (info.tipo === 'MEMBRO' ? DEFAULT_CHARACTER_BUILD : null)

            const activeAreaPreview = areaDrag
              ? {
                  tipo: areaShape,
                  origemCol: areaDrag.origemCol,
                  origemRow: areaDrag.origemRow,
                  alvoCol: areaDrag.alvoCol,
                  alvoRow: areaDrag.alvoRow,
                }
              : null
            const inActiveArea =
              (activeAreaPreview && isCellInArea(pos.col, pos.row, activeAreaPreview)) ||
              mapa.marcadoresArea.some((area) => isCellInArea(pos.col, pos.row, area))

            const pedestalStyle = isTurn
              ? 'border-rose-400 bg-rose-500/40 ring-2 ring-rose-400/80 shadow-[0_0_16px_rgba(244,63,94,0.9)]'
              : inActiveArea
                ? 'border-orange-400 bg-orange-500/45 ring-2 ring-orange-400 shadow-[0_0_14px_rgba(249,115,22,0.85)]'
                : isSelected
                  ? 'border-sky-300 bg-sky-400/35 ring-2 ring-sky-300/70 shadow-[0_0_12px_rgba(56,189,248,0.7)]'
                  : isMonstro
                    ? 'border-rose-500/90 bg-rose-950/70'
                    : isFamiliar
                      ? 'border-amber-400/90 bg-amber-950/70'
                      : 'border-sky-400/90 bg-sky-950/70'

            const hpTooltip =
              isMonstro && !isMestre
                ? `${info.nome} (${saudeTexto(info.hpAtual, info.hpMax)})`
                : `${info.nome} (${info.hpAtual}/${info.hpMax} PV)`

            return (
              <div
                key={pos.combatenteId}
                role="button"
                tabIndex={0}
                aria-label={`Peça ${info.nome} em ${pos.col},${pos.row}`}
                data-testid={`mapa-peca-${pos.combatenteId}`}
                title={
                  movable
                    ? `${hpTooltip} — Arraste ou use as setas para mover`
                    : hpTooltip
                }
                onClick={(e) => {
                  e.stopPropagation()
                  onSelectEntity(info.entityKey)
                }}
                onPointerDown={(e) => {
                  if (tool !== 'mover') return
                  e.stopPropagation()
                  onSelectEntity(info.entityKey)
                  if (!movable) return
                  setDraggingPeca({
                    combatenteId: pos.combatenteId,
                    tamanho: pos.tamanho,
                    startCol: pos.col,
                    startRow: pos.row,
                    hoverCol: pos.col,
                    hoverRow: pos.row,
                    moved: false,
                  })
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    onSelectEntity(info.entityKey)
                    return
                  }
                  if (!movable) return
                  let nextCol = pos.col
                  let nextRow = pos.row
                  if (e.key === 'ArrowLeft') nextCol -= 1
                  else if (e.key === 'ArrowRight') nextCol += 1
                  else if (e.key === 'ArrowUp') nextRow -= 1
                  else if (e.key === 'ArrowDown') nextRow += 1
                  else return

                  e.preventDefault()
                  const maxCol = Math.max(0, mapa.larguraCols - pos.tamanho)
                  const maxRow = Math.max(0, mapa.alturaRows - pos.tamanho)
                  const clampedCol = Math.max(0, Math.min(maxCol, nextCol))
                  const clampedRow = Math.max(0, Math.min(maxRow, nextRow))
                  if (clampedCol !== pos.col || clampedRow !== pos.row) {
                    onMovePeca(pos.combatenteId, clampedCol, clampedRow)
                  }
                }}
                className={`group absolute z-20 flex flex-col items-center justify-center p-0.5 transition-[left,top] ${
                  isBeingDragged ? 'z-30 duration-0' : 'duration-150'
                } ${movable ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'} ${
                  !pos.visivel ? 'opacity-55' : ''
                }`}
                style={{
                  left: `${displayCol * CELL_PX}px`,
                  top: `${displayRow * CELL_PX}px`,
                  width: `${pos.tamanho * CELL_PX}px`,
                  height: `${pos.tamanho * CELL_PX}px`,
                }}
              >
                {effectiveAvatar ? (
                  <div
                    className={`relative flex size-full items-end justify-center ${
                      isDown ? 'grayscale opacity-65' : ''
                    }`}
                  >
                    {/* Pedestal tático no chão do grid */}
                    <div
                      className={`pointer-events-none absolute bottom-1.5 h-[28%] w-[78%] rounded-full border-2 transition-all ${pedestalStyle} ${
                        primaryCondStyle ? `ring-2 ${primaryCondStyle.ring}` : ''
                      } ${!pos.visivel ? 'border-dashed' : ''}`}
                    />
                    {/* Sprite em pixel art do personagem criado no site (fundo transparente) */}
                    <PixelAvatarCanvas
                      build={effectiveAvatar}
                      showBackground={false}
                      className="pointer-events-none relative z-10 size-[112%] -translate-y-1 object-contain drop-shadow-[0_3px_4px_rgba(0,0,0,0.9)]"
                    />
                    {isDown && (
                      <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
                        <span className="rounded-full bg-rose-950/85 p-1 ring-1 ring-rose-400">
                          <Skull className="size-3.5 text-rose-200" />
                        </span>
                      </div>
                    )}
                    {!pos.visivel && isMestre && (
                      <span
                        title="Oculto para jogadores"
                        className="absolute top-0 right-0 z-20 rounded-full bg-slate-950/90 p-0.5 text-amber-300"
                      >
                        <EyeOff className="size-3" />
                      </span>
                    )}
                  </div>
                ) : (
                  <div
                    className={`relative flex size-full items-center justify-center overflow-hidden rounded-full border-2 bg-slate-900/90 ${pedestalStyle} ${
                      isDown ? 'grayscale opacity-65' : ''
                    } ${!pos.visivel ? 'border-dashed' : ''}`}
                  >
                    {isMonstro ? (
                      <img
                        src="/pixel-creator/icons/icon_skull.png"
                        alt={info.nome}
                        className="size-7 object-contain drop-shadow"
                        style={{ imageRendering: 'pixelated' }}
                      />
                    ) : isFamiliar ? (
                      <PawPrint className="size-5 text-amber-400" />
                    ) : (
                      <User className="size-5 text-sky-400" />
                    )}

                    {isDown && (
                      <div className="absolute inset-0 flex items-center justify-center bg-rose-950/60">
                        <Skull className="size-4 text-rose-200" />
                      </div>
                    )}

                    {!pos.visivel && isMestre && (
                      <span
                        title="Oculto para jogadores"
                        className="absolute top-0 right-0 rounded-full bg-slate-950/90 p-0.5 text-amber-300"
                      >
                        <EyeOff className="size-3" />
                      </span>
                    )}
                  </div>
                )}

                {/* Badges de Status estilo Owlbear Rodeo (Condições + CA + HP Temp) */}
                {condicoes.length > 0 && (
                  <div
                    data-testid={`mapa-peca-status-${pos.combatenteId}`}
                    className="pointer-events-none absolute -top-2 left-1/2 z-30 flex -translate-x-1/2 items-center gap-0.5"
                    title={condicoes.join(', ')}
                  >
                    {condicoes.slice(0, 3).map((cond) => {
                      const st = getCondicaoStyle(cond)
                      return (
                        <span
                          key={cond}
                          className={`rounded-full px-1 py-0 text-[8px] font-extrabold text-slate-950 shadow ring-1 ring-black/60 ${st.bg}`}
                        >
                          {st.abbr}
                        </span>
                      )
                    })}
                    {condicoes.length > 3 && (
                      <span className="rounded-full bg-slate-900 px-1 text-[8px] font-bold text-white ring-1 ring-white/30">
                        +{condicoes.length - 3}
                      </span>
                    )}
                  </div>
                )}

                {(info.tipo !== 'MONSTRO' || isMestre) && info.ca !== null && info.ca !== undefined && (
                  <span
                    title={`CA ${info.ca}`}
                    className="pointer-events-none absolute -top-1 -left-1 z-25 flex size-4 items-center justify-center rounded-full border border-sky-300/60 bg-slate-950/90 text-[8px] font-bold text-sky-200 shadow"
                  >
                    {info.ca}
                  </span>
                )}

                {(info.hpTemp ?? 0) > 0 && (info.tipo !== 'MONSTRO' || isMestre) && (
                  <span
                    title={`+${info.hpTemp} HP Temporário`}
                    className="pointer-events-none absolute -top-1 -right-1 z-25 rounded-full border border-cyan-300/60 bg-cyan-950/90 px-1 text-[8px] font-bold text-cyan-200 shadow"
                  >
                    +{info.hpTemp}
                  </span>
                )}

                {(() => {
                  const badge = monsterBadges.get(pos.combatenteId)
                  if (!badge) return null
                  return (
                    <span
                      data-testid={`mapa-peca-num-${pos.combatenteId}`}
                      className={`pointer-events-none absolute right-0 bottom-2 z-30 rounded-full px-1 text-[9px] font-extrabold shadow ring-1 ring-black/70 ${badge.colorClass}`}
                    >
                      #{badge.num}
                    </span>
                  )
                })()}

                {/* Barra de PV compacta */}
                <div className="pointer-events-none absolute right-1 bottom-0.5 left-1 h-1.5 overflow-hidden rounded-full bg-slate-950/85 ring-1 ring-black/50">
                  <div
                    className={`h-full ${hpBarColor(info.hpAtual, info.hpMax)}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>

                {/* Rótulo de nome */}
                <span className="pointer-events-none absolute -bottom-4 left-1/2 z-30 max-w-[96px] -translate-x-1/2 truncate rounded bg-slate-950/85 px-1.5 py-0 text-[10px] font-medium text-slate-100 shadow">
                  {info.nome}
                </span>
              </div>
            )
          })}

          {/* Objetos de Cenário (Portas, Baús, Armadilhas, Tochas, Pistas, Portais) */}
          {(mapa.objetos ?? []).map((obj) => {
            const isSelObj = selectedObjetoId === obj.id
            return (
              <div
                key={obj.id}
                data-testid={`mapa-objeto-${obj.id}`}
                title={`${obj.nome}${obj.nota ? ` — ${obj.nota}` : ''}${!obj.visivel ? ' (Oculto)' : ''}`}
                onPointerDown={(e) => {
                  e.stopPropagation()
                  if (isMestre) {
                    setSelectedObjetoId((prev) => (prev === obj.id ? null : obj.id))
                  }
                }}
                className={`absolute z-18 flex items-center justify-center rounded-md border bg-slate-950/80 shadow transition-transform ${
                  isMestre ? 'cursor-pointer hover:scale-105' : 'pointer-events-none'
                } ${isSelObj ? 'border-amber-400 ring-2 ring-amber-400' : 'border-white/25'} ${
                  !obj.visivel ? 'border-dashed opacity-55' : ''
                }`}
                style={{
                  left: `${obj.col * CELL_PX + 6}px`,
                  top: `${obj.row * CELL_PX + 6}px`,
                  width: `${CELL_PX - 12}px`,
                  height: `${CELL_PX - 12}px`,
                }}
              >
                {renderObjetoIcon(obj)}
                {!obj.visivel && isMestre && (
                  <EyeOff className="absolute -top-1 -right-1 size-3 rounded-full bg-slate-950 p-0.5 text-amber-300" />
                )}

                {isSelObj && isMestre && (
                  <div
                    className="absolute -top-9 left-1/2 z-50 flex -translate-x-1/2 items-center gap-1 rounded-md border border-border bg-slate-950/95 px-1.5 py-1 shadow-xl"
                    onPointerDown={(e) => e.stopPropagation()}
                  >
                    {(obj.tipo === 'porta' || obj.tipo === 'bau') && onUpdateObjeto && (
                      <button
                        type="button"
                        className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-amber-300 hover:bg-slate-800"
                        onClick={() => onUpdateObjeto(obj.id, { aberto: !obj.aberto })}
                      >
                        {obj.aberto ? 'Fechar' : 'Abrir'}
                      </button>
                    )}
                    {onUpdateObjeto && (
                      <button
                        type="button"
                        aria-label={obj.visivel ? `Ocultar ${obj.nome}` : `Revelar ${obj.nome}`}
                        className="rounded p-1 text-slate-200 hover:bg-slate-800"
                        onClick={() => onUpdateObjeto(obj.id, { visivel: !obj.visivel })}
                      >
                        {obj.visivel ? <Eye className="size-3" /> : <EyeOff className="size-3 text-amber-300" />}
                      </button>
                    )}
                    {onDeleteObjeto && (
                      <button
                        type="button"
                        aria-label={`Remover ${obj.nome}`}
                        className="rounded p-1 text-rose-400 hover:bg-slate-800"
                        onClick={() => {
                          setSelectedObjetoId(null)
                          onDeleteObjeto(obj.id)
                        }}
                      >
                        <Trash2 className="size-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            )
          })}

          {/* Camada de Escuridão Dinâmica (Iluminação de Aliados & Tochas) */}
          {mapa.escuroAtivo && (
            <svg
              data-testid="mapa-light-layer"
              className="pointer-events-none absolute inset-0 z-32"
              width={boardWidth}
              height={boardHeight}
            >
              <defs>
                <radialGradient id="lightFeather">
                  <stop offset="55%" stopColor="black" />
                  <stop offset="100%" stopColor="white" />
                </radialGradient>
                <mask id={`darkMask-${mapa.id}`}>
                  <rect width={boardWidth} height={boardHeight} fill="white" />
                  {mapa.posicoes.map((pos) => {
                    const info = pecasCatalogo.get(pos.combatenteId)
                    if (!info || info.tipo === 'MONSTRO') return null
                    const cx = (pos.col + pos.tamanho / 2) * CELL_PX
                    const cy = (pos.row + pos.tamanho / 2) * CELL_PX
                    return (
                      <circle
                        key={`vision-${pos.combatenteId}`}
                        cx={cx}
                        cy={cy}
                        r={4.2 * CELL_PX}
                        fill="url(#lightFeather)"
                      />
                    )
                  })}
                  {(mapa.objetos ?? []).map((obj) => {
                    if (!obj.raioLuz || obj.raioLuz <= 0) return null
                    const cx = (obj.col + 0.5) * CELL_PX
                    const cy = (obj.row + 0.5) * CELL_PX
                    return (
                      <circle
                        key={`lamp-${obj.id}`}
                        cx={cx}
                        cy={cy}
                        r={(obj.raioLuz + 0.5) * CELL_PX}
                        fill="url(#lightFeather)"
                      />
                    )
                  })}
                </mask>
              </defs>
              <rect
                width={boardWidth}
                height={boardHeight}
                fill="#020617"
                fillOpacity={isMestre ? 0.5 : 0.92}
                mask={`url(#darkMask-${mapa.id})`}
              />
            </svg>
          )}

          {/* Camada da Névoa de Guerra (Fog of War) */}
          {mapa.fogAtivo && mapa.fogOcultas.length > 0 && (
            <div data-testid="mapa-fog-layer" className="pointer-events-none absolute inset-0 z-35">
              {mapa.fogOcultas.map((cellKey) => {
                const [colStr, rowStr] = cellKey.split(',')
                const col = Number(colStr)
                const row = Number(rowStr)
                if (Number.isNaN(col) || Number.isNaN(row)) return null
                return (
                  <div
                    key={cellKey}
                    className={`absolute ${
                      isMestre
                        ? 'border border-slate-500/20 bg-slate-950/55'
                        : 'bg-slate-950'
                    }`}
                    style={{
                      left: `${col * CELL_PX}px`,
                      top: `${row * CELL_PX}px`,
                      width: `${CELL_PX}px`,
                      height: `${CELL_PX}px`,
                    }}
                  />
                )
              })}
            </div>
          )}

          {/* Ping Sincronizado */}
          {mapa.ultimoPing && nowTs - mapa.ultimoPing.timestamp < 4500 && (
            <div
              data-testid="mapa-ping-indicator"
              className="pointer-events-none absolute z-40 flex items-center justify-center"
              style={{
                left: `${mapa.ultimoPing.col * CELL_PX}px`,
                top: `${mapa.ultimoPing.row * CELL_PX}px`,
                width: `${CELL_PX}px`,
                height: `${CELL_PX}px`,
              }}
            >
              <span
                className="absolute size-12 animate-ping rounded-full opacity-75"
                style={{ backgroundColor: mapa.ultimoPing.cor }}
              />
              <span
                className="relative size-4 rounded-full border-2 border-white shadow-lg"
                style={{ backgroundColor: mapa.ultimoPing.cor }}
              />
              <span className="absolute -top-5 left-1/2 -translate-x-1/2 rounded bg-slate-950/90 px-1.5 py-0.5 text-[10px] font-semibold whitespace-nowrap text-white shadow">
                {mapa.ultimoPing.autorNome}
              </span>
            </div>
          )}
        </div>

        {/* Dica de atalhos no rodapé do canvas */}
        <div className="pointer-events-none absolute right-3 bottom-2 left-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300/80">
          <span>
            {tool === 'regua'
              ? 'Arraste entre dois pontos para medir distância'
              : tool === 'ping'
                ? 'Clique em qualquer ponto do mapa para chamar a atenção da mesa'
                : tool === 'area'
                  ? 'Arraste do ponto de origem até o alvo para projetar a área da magia'
                  : tool === 'fog_revelar'
                    ? 'Arraste sobre a névoa para revelar o mapa aos jogadores'
                    : tool === 'fog_ocultar'
                      ? 'Arraste sobre o mapa para cobrir com névoa'
                      : tool === 'objeto'
                        ? `Clique no grid para posicionar: ${OBJETO_LABELS[objetoTipo]}`
                        : 'Arraste sua peça para mover · Arraste o fundo para navegar · Scroll para zoom'}
          </span>
          {selectedPecaPos && tool === 'mover' && (
            <span className="rounded bg-slate-900/80 px-2 py-0.5 text-sky-300">
              Selecionado: {selectedPecaPos.info.nome} (Alt+Clique ou setas para mover)
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
