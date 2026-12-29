import { useEffect, useRef, useState } from 'react'
import {
  EyeOff,
  Grid3X3,
  Hand,
  LocateFixed,
  Map as MapIcon,
  Minus,
  PawPrint,
  Plus,
  Ruler,
  Settings2,
  Skull,
  User,
} from 'lucide-react'
import { PixelAvatarCanvas } from './pixel-avatar-canvas'
import { Button } from './ui/button'
import { DEFAULT_CHARACTER_BUILD, type CharacterBuild } from '@/data/pixel-creator-assets'
import { findMapaPreset, MAPAS_PRESETS } from '@/data/mapas-presets'
import { fetchMapaCustomImageUrl } from '@/lib/mesa-ao-vivo-api'
import type { MapaPosicaoDto, MesaMapaDetalheDto, MesaMapaResumoDto } from '@/mesas/types'

export interface MapaPecaInfo {
  combatenteId: string
  entityKey: string
  nome: string
  tipo: 'MEMBRO' | 'FAMILIAR' | 'MONSTRO'
  hpAtual: number
  hpMax: number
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
}: MesaMapaCanvasProps) {
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const boardRef = useRef<HTMLDivElement | null>(null)

  const [zoom, setZoom] = useState<number>(0.85)
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 })
  const [tool, setTool] = useState<'mover' | 'regua'>('mover')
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

        <div className="flex flex-wrap items-center gap-1">
          <Button
            type="button"
            size="sm"
            variant={tool === 'mover' ? 'default' : 'outline'}
            className="h-7 px-2 text-xs"
            onClick={() => {
              setTool('mover')
              setRulerDrag(null)
            }}
            title="Modo Mover & Navegar"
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
            title="Medir distância no grid"
          >
            <Ruler className="size-3" />
            Régua
          </Button>

          <div className="mx-0.5 flex items-center rounded-md border bg-background/70">
            <button
              type="button"
              aria-label="Diminuir zoom"
              className="px-1.5 py-1 text-xs hover:bg-muted"
              onClick={() => setZoom((z) => Math.max(0.4, Number((z - 0.15).toFixed(2))))}
            >
              <Minus className="size-3" />
            </button>
            <button
              type="button"
              aria-label="Resetar câmera"
              title="Centralizar câmera"
              className="px-1.5 py-0.5 text-[11px] font-medium tabular-nums hover:bg-muted"
              onClick={handleResetView}
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              aria-label="Aumentar zoom"
              className="px-1.5 py-1 text-xs hover:bg-muted"
              onClick={() => setZoom((z) => Math.min(2.2, Number((z + 0.15).toFixed(2))))}
            >
              <Plus className="size-3" />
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
        className={`relative flex h-[540px] w-full select-none items-center justify-center overflow-hidden bg-slate-950/90 ${
          tool === 'regua' ? 'cursor-crosshair' : panning ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onWheel={(e) => {
          if (e.ctrlKey || e.metaKey || Math.abs(e.deltaY) > 0) {
            e.preventDefault()
            const delta = e.deltaY < 0 ? 0.1 : -0.1
            setZoom((z) => Math.max(0.4, Math.min(2.2, Number((z + delta).toFixed(2)))))
          }
        }}
        onPointerDown={(e) => {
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
        onPointerUp={() => {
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
          if (rulerDrag) {
            setRulerDrag(null)
          }
          if (panning) {
            setPanning(null)
          }
        }}
        onPointerLeave={() => {
          if (panning) setPanning(null)
        }}
      >
        {loadingBg && (
          <div className="pointer-events-none absolute top-3 left-3 z-20 rounded bg-slate-900/80 px-2.5 py-1 text-xs text-slate-200">
            Carregando imagem do mapa...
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
            backgroundSize: '100% 100%',
            backgroundPosition: 'center',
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

            const effectiveAvatar =
              info.pixelAvatar ?? (info.tipo === 'MEMBRO' ? DEFAULT_CHARACTER_BUILD : null)

            const pedestalStyle = isTurn
              ? 'border-rose-400 bg-rose-500/40 ring-2 ring-rose-400/80 shadow-[0_0_16px_rgba(244,63,94,0.9)]'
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
                  if (tool === 'regua') return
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
                        !pos.visivel ? 'border-dashed' : ''
                      }`}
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
                      <Skull className="size-5 text-rose-400" />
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
        </div>

        {/* Dica de atalhos no rodapé do canvas */}
        <div className="pointer-events-none absolute right-3 bottom-2 left-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300/80">
          <span>
            {tool === 'regua'
              ? 'Arraste entre dois pontos para medir distância'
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
