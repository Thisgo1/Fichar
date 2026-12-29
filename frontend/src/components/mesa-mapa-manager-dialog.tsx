import { useState } from 'react'
import {
  Check,
  Dices,
  Eye,
  EyeOff,
  ImagePlus,
  MapPin,
  Plus,
  Trash2,
  X,
} from 'lucide-react'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Input } from './ui/input'
import type { MapaPecaInfo } from './mesa-mapa-canvas'
import { MAPAS_PRESETS } from '@/data/mapas-presets'
import {
  generateProceduralDungeonSvg,
  svgToWebpDataUrl,
  type ProceduralDungeonTheme,
} from '@/lib/dungeon-generator'
import { compressMapImageFile } from '@/lib/image-compress'
import type { MesaMapaDetalheDto, MesaMapaResumoDto } from '@/mesas/types'

interface MesaMapaManagerDialogProps {
  open: boolean
  onClose: () => void
  mapas: MesaMapaResumoDto[]
  mapaAtivo: MesaMapaDetalheDto | null
  pecasCatalogo: Map<string, MapaPecaInfo>
  onCreateMapa: (input: {
    nome: string
    presetId: string
    larguraCols: number
    alturaRows: number
    ativar: boolean
  }) => Promise<void>
  onAtivarMapa: (mapaId: string) => Promise<void>
  onDeleteMapa: (mapaId: string) => Promise<void>
  onUpdateMapa: (
    mapaId: string,
    input: {
      nome?: string
      presetId?: string | null
      larguraCols?: number
      alturaRows?: number
      escalaMetros?: number
      gridVisivel?: boolean
      gridOpacidade?: number
      imagemOffsetX?: number
      imagemOffsetY?: number
      imagemEscala?: number
    },
  ) => Promise<void>
  onUploadImagem: (mapaId: string, dataUrl: string) => Promise<void>
  onUpsertPosicao: (
    mapaId: string,
    combatenteId: string,
    input: { col: number; row: number; tamanho?: number; visivel?: boolean },
  ) => Promise<void>
  onRemovePosicao: (mapaId: string, combatenteId: string) => Promise<void>
}

function MapaAtivoGridForm({
  mapaAtivo,
  onUpdateMapa,
}: {
  mapaAtivo: MesaMapaDetalheDto
  onUpdateMapa: MesaMapaManagerDialogProps['onUpdateMapa']
}) {
  const [editNome, setEditNome] = useState(mapaAtivo.nome)
  const [editCols, setEditCols] = useState(mapaAtivo.larguraCols)
  const [editRows, setEditRows] = useState(mapaAtivo.alturaRows)
  const [editEscala, setEditEscala] = useState(mapaAtivo.escalaMetros)
  const [editOpacidade, setEditOpacidade] = useState(mapaAtivo.gridOpacidade)
  const [editOffsetX, setEditOffsetX] = useState(mapaAtivo.imagemOffsetX ?? 0)
  const [editOffsetY, setEditOffsetY] = useState(mapaAtivo.imagemOffsetY ?? 0)
  const [editImgEscala, setEditImgEscala] = useState(Math.round((mapaAtivo.imagemEscala ?? 1) * 100))

  return (
    <form
      className="grid grid-cols-2 gap-2 rounded-lg border bg-muted/20 p-3 sm:grid-cols-5"
      onSubmit={(e) => {
        e.preventDefault()
        void onUpdateMapa(mapaAtivo.id, {
          nome: editNome.trim() || mapaAtivo.nome,
          larguraCols: Math.max(5, Math.min(60, editCols)),
          alturaRows: Math.max(5, Math.min(60, editRows)),
          escalaMetros: Math.max(0.5, Math.min(100, editEscala)),
          gridOpacidade: Math.max(0, Math.min(1, editOpacidade)),
          imagemOffsetX: Math.max(-1000, Math.min(1000, editOffsetX)),
          imagemOffsetY: Math.max(-1000, Math.min(1000, editOffsetY)),
          imagemEscala: Math.max(0.5, Math.min(2.5, editImgEscala / 100)),
        })
      }}
    >
      <div className="col-span-2 space-y-1 sm:col-span-1">
        <label className="text-[11px] text-muted-foreground" htmlFor="edit-mapa-nome">
          Nome
        </label>
        <Input
          id="edit-mapa-nome"
          className="h-7 text-xs"
          value={editNome}
          onChange={(e) => setEditNome(e.target.value)}
        />
      </div>
      <div className="space-y-1">
        <label className="text-[11px] text-muted-foreground" htmlFor="edit-mapa-cols">
          Colunas
        </label>
        <Input
          id="edit-mapa-cols"
          type="number"
          min={5}
          max={60}
          className="h-7 text-xs"
          value={editCols}
          onChange={(e) => setEditCols(Number(e.target.value))}
        />
      </div>
      <div className="space-y-1">
        <label className="text-[11px] text-muted-foreground" htmlFor="edit-mapa-rows">
          Linhas
        </label>
        <Input
          id="edit-mapa-rows"
          type="number"
          min={5}
          max={60}
          className="h-7 text-xs"
          value={editRows}
          onChange={(e) => setEditRows(Number(e.target.value))}
        />
      </div>
      <div className="space-y-1">
        <label className="text-[11px] text-muted-foreground" htmlFor="edit-mapa-escala">
          Metros/quad.
        </label>
        <Input
          id="edit-mapa-escala"
          type="number"
          step="0.5"
          min={0.5}
          max={100}
          className="h-7 text-xs"
          value={editEscala}
          onChange={(e) => setEditEscala(Number(e.target.value))}
        />
      </div>
      <div className="flex flex-col justify-end gap-1">
        <label className="text-[11px] text-muted-foreground" htmlFor="edit-mapa-opac">
          Grade ({Math.round(editOpacidade * 100)}%)
        </label>
        <div className="flex items-center gap-1.5">
          <input
            id="edit-mapa-opac"
            type="range"
            min={0}
            max={1}
            step={0.05}
            className="w-full"
            value={editOpacidade}
            onChange={(e) => setEditOpacidade(Number(e.target.value))}
          />
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-[11px] text-muted-foreground" htmlFor="edit-mapa-offsetx">
          Desloc. X (px)
        </label>
        <Input
          id="edit-mapa-offsetx"
          type="number"
          min={-1000}
          max={1000}
          className="h-7 text-xs"
          value={editOffsetX}
          onChange={(e) => setEditOffsetX(Number(e.target.value))}
        />
      </div>
      <div className="space-y-1">
        <label className="text-[11px] text-muted-foreground" htmlFor="edit-mapa-offsety">
          Desloc. Y (px)
        </label>
        <Input
          id="edit-mapa-offsety"
          type="number"
          min={-1000}
          max={1000}
          className="h-7 text-xs"
          value={editOffsetY}
          onChange={(e) => setEditOffsetY(Number(e.target.value))}
        />
      </div>
      <div className="space-y-1">
        <label className="text-[11px] text-muted-foreground" htmlFor="edit-mapa-imgescala">
          Escala img (%)
        </label>
        <Input
          id="edit-mapa-imgescala"
          type="number"
          min={50}
          max={250}
          step={5}
          className="h-7 text-xs"
          value={editImgEscala}
          onChange={(e) => setEditImgEscala(Number(e.target.value))}
        />
      </div>
      <div className="col-span-2 flex items-end justify-end">
        <Button type="submit" size="sm" className="h-7 px-3 text-xs">
          Salvar Configurações
        </Button>
      </div>
    </form>
  )
}

export function MesaMapaManagerDialog({
  open,
  onClose,
  mapas,
  mapaAtivo,
  pecasCatalogo,
  onCreateMapa,
  onAtivarMapa,
  onDeleteMapa,
  onUpdateMapa,
  onUploadImagem,
  onUpsertPosicao,
  onRemovePosicao,
}: MesaMapaManagerDialogProps) {
  const [novoNome, setNovoNome] = useState('Nova Cena')
  const [novoPresetId, setNovoPresetId] = useState(MAPAS_PRESETS[0].id)
  const [uploading, setUploading] = useState(false)
  const [procTheme, setProcTheme] = useState<ProceduralDungeonTheme>('masmorra')
  const [localError, setLocalError] = useState<string | null>(null)

  if (!open) return null

  const posByCombId = new Map((mapaAtivo?.posicoes ?? []).map((p) => [p.combatenteId, p]))
  const todasPecas = Array.from(pecasCatalogo.values())

  function findFreeCell(): { col: number; row: number } {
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Gerenciar Mapas e Cenas"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <Card
        className="max-h-[90vh] w-full max-w-3xl overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <CardHeader className="flex flex-row items-center justify-between border-b pb-3">
          <CardTitle className="text-base font-bold">Gerenciar Mapas & Cenas da Mesa</CardTitle>
          <Button type="button" size="sm" variant="ghost" onClick={onClose} aria-label="Fechar gerenciador">
            <X className="size-4" />
          </Button>
        </CardHeader>

        <CardContent className="flex flex-col gap-5 pt-4 text-xs">
          {localError && (
            <div className="rounded-md border border-rose-300 bg-rose-50 px-3 py-2 text-rose-800">
              {localError}
            </div>
          )}

          {/* 1. Lista de Cenas e Criação */}
          <section className="space-y-2.5">
            <h4 className="font-bold uppercase tracking-wider text-muted-foreground">
              Cenas da Mesa ({mapas.length})
            </h4>
            {mapas.length > 0 && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {mapas.map((m) => (
                  <div
                    key={m.id}
                    className={`flex items-center justify-between gap-2 rounded-lg border px-3 py-2 ${
                      m.ativo
                        ? 'border-amber-500 bg-amber-500/10'
                        : 'border-border bg-muted/30'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 font-semibold">
                        <span className="truncate">{m.nome}</span>
                        {m.ativo && (
                          <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                            ATIVO
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-muted-foreground">
                        {m.larguraCols}×{m.alturaRows} · {m.hasCustomImage ? 'Upload próprio' : 'Preset'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {!m.ativo && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          className="h-7 px-2 text-xs"
                          onClick={() => void onAtivarMapa(m.id)}
                        >
                          <Check className="size-3" />
                          Ativar
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        aria-label={`Excluir mapa ${m.nome}`}
                        className="h-7 px-2 text-destructive"
                        onClick={() => void onDeleteMapa(m.id)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form
              className="flex flex-wrap items-end gap-2 rounded-lg border border-dashed p-2.5"
              onSubmit={async (e) => {
                e.preventDefault()
                if (!novoNome.trim()) return
                setLocalError(null)
                const preset = MAPAS_PRESETS.find((p) => p.id === novoPresetId) ?? MAPAS_PRESETS[0]
                await onCreateMapa({
                  nome: novoNome.trim(),
                  presetId: preset.id,
                  larguraCols: preset.defaultCols,
                  alturaRows: preset.defaultRows,
                  ativar: true,
                })
                setNovoNome('Nova Cena')
              }}
            >
              <div className="min-w-[160px] flex-1 space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground" htmlFor="novo-mapa-nome">
                  Nome da nova cena
                </label>
                <Input
                  id="novo-mapa-nome"
                  className="h-8 text-xs"
                  value={novoNome}
                  onChange={(e) => setNovoNome(e.target.value)}
                  placeholder="Ex.: Cripta Subterrânea"
                />
              </div>
              <div className="min-w-[180px] space-y-1">
                <label className="text-[11px] font-medium text-muted-foreground" htmlFor="novo-mapa-preset">
                  Preset inicial
                </label>
                <select
                  id="novo-mapa-preset"
                  className="h-8 w-full rounded-md border bg-background px-2 text-xs"
                  value={novoPresetId}
                  onChange={(e) => setNovoPresetId(e.target.value)}
                >
                  {MAPAS_PRESETS.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.nome} ({p.defaultCols}×{p.defaultRows})
                    </option>
                  ))}
                </select>
              </div>
              <Button type="submit" size="sm" className="h-8">
                <Plus className="size-3.5" />
                Criar & Ativar
              </Button>
            </form>
          </section>

          {/* 2. Configuração de Fundo (Presets + Upload) e Grade do Mapa Ativo */}
          {mapaAtivo && (
            <>
              <section className="space-y-3 border-t pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h4 className="font-bold uppercase tracking-wider text-muted-foreground">
                    Fundo do Mapa Ativo · {mapaAtivo.nome}
                  </h4>
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1 rounded-md border bg-muted/40 p-1">
                      <select
                        aria-label="Tema do gerador procedural"
                        className="h-6 rounded bg-background px-1.5 text-[11px]"
                        value={procTheme}
                        onChange={(e) => setProcTheme(e.target.value as ProceduralDungeonTheme)}
                      >
                        <option value="masmorra">Masmorra</option>
                        <option value="caverna">Caverna</option>
                        <option value="cripta">Cripta</option>
                      </select>
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        className="h-6 px-2 text-[11px]"
                        disabled={uploading}
                        onClick={async () => {
                          setLocalError(null)
                          setUploading(true)
                          try {
                            const svg = generateProceduralDungeonSvg(
                              mapaAtivo.larguraCols,
                              mapaAtivo.alturaRows,
                              procTheme,
                            )
                            const dataUrl = await svgToWebpDataUrl(
                              svg,
                              mapaAtivo.larguraCols * 48,
                              mapaAtivo.alturaRows * 48,
                            )
                            await onUploadImagem(mapaAtivo.id, dataUrl)
                          } catch (err) {
                            setLocalError(
                              err instanceof Error ? err.message : 'Erro ao gerar mapa procedural',
                            )
                          } finally {
                            setUploading(false)
                          }
                        }}
                      >
                        <Dices className="size-3" />
                        Gerar Aleatório
                      </Button>
                    </div>
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-xs hover:opacity-90">
                      <ImagePlus className="size-3.5" />
                      {uploading ? 'Enviando imagem...' : 'Fazer Upload de Mapa'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        aria-label="Upload de imagem do mapa"
                        className="sr-only"
                        disabled={uploading}
                        onChange={async (e) => {
                          const file = e.target.files?.[0]
                          e.target.value = ''
                          if (!file) return
                          setLocalError(null)
                          setUploading(true)
                          try {
                            const dataUrl = await compressMapImageFile(file)
                            await onUploadImagem(mapaAtivo.id, dataUrl)
                          } catch (err) {
                            setLocalError(
                              err instanceof Error ? err.message : 'Erro ao processar imagem do mapa',
                            )
                          } finally {
                            setUploading(false)
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {MAPAS_PRESETS.map((preset) => {
                    const selected = !mapaAtivo.hasCustomImage && mapaAtivo.presetId === preset.id
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => void onUpdateMapa(mapaAtivo.id, { presetId: preset.id })}
                        className={`flex flex-col overflow-hidden rounded-lg border text-left transition-all ${
                          selected
                            ? 'border-amber-500 ring-2 ring-amber-500/50'
                            : 'border-border hover:border-foreground/40'
                        }`}
                      >
                        <div
                          className="h-16 w-full bg-cover bg-center"
                          style={{ backgroundImage: `url("${preset.imageUrl}")` }}
                        />
                        <div className="p-2">
                          <div className="font-semibold">{preset.nome}</div>
                          <div className="line-clamp-1 text-[10px] text-muted-foreground">
                            {preset.subtitulo}
                          </div>
                        </div>
                      </button>
                    )
                  })}
                </div>

                <MapaAtivoGridForm
                  key={`${mapaAtivo.id}:${mapaAtivo.updatedAt}`}
                  mapaAtivo={mapaAtivo}
                  onUpdateMapa={onUpdateMapa}
                />
              </section>

              {/* 3. Bandeja de Peças no Mapa Ativo */}
              <section className="space-y-2 border-t pt-4">
                <h4 className="font-bold uppercase tracking-wider text-muted-foreground">
                  Peças em Cena ({mapaAtivo.posicoes.length}/{todasPecas.length})
                </h4>
                <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                  {todasPecas.map((peca) => {
                    const pos = posByCombId.get(peca.combatenteId)
                    return (
                      <div
                        key={peca.combatenteId}
                        className="flex items-center justify-between gap-2 rounded-md border bg-muted/20 px-2.5 py-1.5"
                      >
                        <div className="min-w-0">
                          <span className="block truncate font-semibold">{peca.nome}</span>
                          <span className="text-[10px] text-muted-foreground">
                            {peca.tipo} {pos ? `· (${pos.col}, ${pos.row})` : '· Fora do mapa'}
                          </span>
                        </div>

                        {pos ? (
                          <div className="flex shrink-0 items-center gap-1">
                            <select
                              aria-label={`Tamanho de ${peca.nome}`}
                              className="rounded border bg-background px-1.5 py-0.5 text-[11px]"
                              value={pos.tamanho}
                              onChange={(e) =>
                                void onUpsertPosicao(mapaAtivo.id, peca.combatenteId, {
                                  col: pos.col,
                                  row: pos.row,
                                  tamanho: Number(e.target.value),
                                })
                              }
                            >
                              <option value={1}>1×1</option>
                              <option value={2}>2×2</option>
                              <option value={3}>3×3</option>
                              <option value={4}>4×4</option>
                            </select>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="h-7 px-1.5"
                              title={pos.visivel ? 'Ocultar dos jogadores' : 'Revelar aos jogadores'}
                              aria-label={pos.visivel ? `Ocultar ${peca.nome}` : `Revelar ${peca.nome}`}
                              onClick={() =>
                                void onUpsertPosicao(mapaAtivo.id, peca.combatenteId, {
                                  col: pos.col,
                                  row: pos.row,
                                  visivel: !pos.visivel,
                                })
                              }
                            >
                              {pos.visivel ? (
                                <Eye className="size-3.5 text-emerald-600" />
                              ) : (
                                <EyeOff className="size-3.5 text-amber-500" />
                              )}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="h-7 px-1.5 text-destructive"
                              title="Retirar do mapa"
                              aria-label={`Retirar ${peca.nome} do mapa`}
                              onClick={() => void onRemovePosicao(mapaAtivo.id, peca.combatenteId)}
                            >
                              <X className="size-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs"
                            onClick={() => {
                              const free = findFreeCell()
                              void onUpsertPosicao(mapaAtivo.id, peca.combatenteId, {
                                col: free.col,
                                row: free.row,
                                tamanho: 1,
                                visivel: true,
                              })
                            }}
                          >
                            <MapPin className="size-3" />
                            Posicionar
                          </Button>
                        )}
                      </div>
                    )
                  })}
                </div>
              </section>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
