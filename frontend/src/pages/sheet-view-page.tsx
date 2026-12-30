import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Share2 } from 'lucide-react'
import { ItemMagiaCard } from '@/components/item-magia-card'
import { ITENS_PRESETS, MAGIAS_PRESETS } from '@/data/compendio-5e'
import { MAGIAS_DETALHES } from '@/data/compendio-5e-detalhes'
import { getSheet, listTemplates } from '../lib/sheets-api'
import { ApiError } from '../lib/api'
import { SHEET_KIND_LABELS, type SheetDto, type SheetTemplateDto } from '../sheets/types'
import { PixelAvatarCanvas } from '@/components/pixel-avatar-canvas'
import type { CharacterBuild } from '@/data/pixel-creator-assets'
import { SheetShareDialog } from '@/components/sheet-share-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingStatus, SkeletonContainer } from '@/components/ui/skeleton'

function displayValue(value: unknown): string {
  if (value === undefined || value === null || value === '') return '—'
  if (typeof value === 'boolean') return value ? 'Sim' : 'Não'
  if (Array.isArray(value)) return value.length ? value.join(', ') : '—'
  return String(value)
}

export function SheetViewPage() {
  const { id } = useParams<{ id: string }>()
  const [sheet, setSheet] = useState<SheetDto | null>(null)
  const [template, setTemplate] = useState<SheetTemplateDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sharingOpen, setSharingOpen] = useState(false)

  useEffect(() => {
    if (!id) return
    Promise.all([getSheet(id), listTemplates()])
      .then(([s, templates]) => {
        setSheet(s)
        setTemplate(templates.find((t) => t.id === s.templateId) ?? null)
      })
      .catch((err: unknown) =>
        setError(err instanceof ApiError ? err.message : 'Não foi possível carregar a ficha'),
      )
  }, [id])

  if (error) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-sm text-destructive">{error}</p>
        <Link to="/mesas" className="text-sm text-primary underline">
          Voltar
        </Link>
      </div>
    )
  }

  if (!sheet) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
        <LoadingStatus loading message="Carregando ficha..." />
        <SkeletonContainer className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div data-skeleton-media="" className="h-16 w-16 shrink-0 rounded-xl" />
              <div className="flex flex-col gap-1.5">
                <span data-skeleton-chip="" className="w-24 rounded px-2 py-0.5 text-xs">
                  Personagem
                </span>
                <h2 className="w-48 text-xl font-bold">Nome da ficha</h2>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Button type="button" variant="outline" size="sm">
                Compartilhar
              </Button>
              <Button type="button" variant="outline" size="sm">
                Editar ficha
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {[0, 1].map((idx) => (
              <Card key={idx}>
                <CardHeader>
                  <CardTitle className="text-base">
                    <h3>Seção da ficha</h3>
                  </CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <p data-skeleton-lines="1">Campo principal</p>
                  <p data-skeleton-lines="2">Detalhes e atributos do personagem</p>
                  <p data-skeleton-lines="1">Valor secundário</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </SkeletonContainer>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {sheet.values &&
            typeof sheet.values.pixelAvatar === 'object' &&
            sheet.values.pixelAvatar !== null && (
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border bg-background/60 shadow-sm">
                <PixelAvatarCanvas
                  build={sheet.values.pixelAvatar as Partial<CharacterBuild>}
                  className="h-full w-full"
                />
              </div>
            )}
          <div className="flex flex-col">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase text-muted-foreground">
              {SHEET_KIND_LABELS[sheet.kind]}
            </span>
            {sheet.owner === false && (
              <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                {sheet.sharedByName ? `Compartilhada por ${sheet.sharedByName}` : 'Compartilhada'}
              </span>
            )}
          </div>
          <h2 className="text-xl font-bold">{sheet.name}</h2>
        </div>
        </div>
        <div className="flex items-center gap-4">
          {sheet.owner && (
            <Button type="button" variant="outline" size="sm" onClick={() => setSharingOpen(true)}>
              <Share2 className="mr-1.5 h-3.5 w-3.5" />
              Compartilhar
            </Button>
          )}
          {(sheet.owner || sheet.canEdit) && (
            <Link to={`/sheets/${sheet.id}/edit`} className="text-sm text-primary underline">
              Editar ficha
            </Link>
          )}
          <Link to="/sheets" className="text-sm text-muted-foreground underline">
            Minhas fichas
          </Link>
        </div>
      </div>

      {(sheet.kind === 'ITEM' || sheet.kind === 'MAGIA') && (
        <div className="mx-auto w-full max-w-sm">
          <ItemMagiaCard
            kind={sheet.kind}
            name={sheet.name}
            damage={typeof sheet.values.damage === 'string' ? sheet.values.damage : null}
            illustration={typeof sheet.values.illustration === 'string' ? sheet.values.illustration : null}
            level={sheet.kind === 'MAGIA' && typeof sheet.values.level === 'number' ? sheet.values.level : null}
            rarity={sheet.kind === 'ITEM' && typeof sheet.values.rarity === 'string' ? sheet.values.rarity : null}
            subtitle={
              sheet.kind === 'ITEM'
                ? [
                    typeof sheet.values.itemType === 'string' ? sheet.values.itemType : '',
                    typeof sheet.values.rarity === 'string' && sheet.values.rarity !== 'Nenhum'
                      ? sheet.values.rarity
                      : '',
                    typeof sheet.values.weight === 'number' && sheet.values.weight > 0
                      ? `${sheet.values.weight} lb`
                      : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')
                : [
                    typeof sheet.values.level === 'number'
                      ? sheet.values.level === 0
                        ? 'Truque'
                        : `${sheet.values.level}º Círculo`
                      : '',
                    typeof sheet.values.school === 'string' ? sheet.values.school : '',
                  ]
                    .filter(Boolean)
                    .join(' · ')
            }
            description={
              sheet.kind === 'ITEM'
                ? [sheet.values.properties, sheet.values.notes]
                    .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
                    .join(' — ')
                : typeof sheet.values.description === 'string'
                  ? sheet.values.description
                  : undefined
            }
          />
        </div>
      )}

      {sheet.kind === 'PERSONAGEM' &&
        typeof sheet.values.equipment === 'string' &&
        sheet.values.equipment.trim().length > 0 && (
          <section className="flex flex-col gap-3">
            <h3 className="text-base font-bold">Cards de Equipamento</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sheet.values.equipment
                .split(/[,\n]+/)
                .map((s) => s.trim())
                .filter(Boolean)
                .map((itemName, idx) => {
                  const preset = ITENS_PRESETS.find((p) => p.nome.toLowerCase() === itemName.toLowerCase())
                  return (
                    <ItemMagiaCard
                      key={`${itemName}-${idx}`}
                      compact
                      kind="ITEM"
                      name={itemName}
                      rarity={preset?.raridade ?? null}
                      subtitle={preset ? [preset.tipo, preset.raridade].filter(Boolean).join(' · ') : 'Item'}
                      description={preset?.detalhes ?? 'Equipamento do personagem.'}
                    />
                  )
                })}
            </div>
          </section>
        )}

      {sheet.kind === 'PERSONAGEM' &&
        typeof sheet.values.spells === 'string' &&
        sheet.values.spells.trim().length > 0 && (
          <section className="flex flex-col gap-3">
            <h3 className="text-base font-bold">Cards de Magias</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {sheet.values.spells
                .split(/[,\n]+/)
                .map((s) => s.trim())
                .filter(Boolean)
                .map((spellName, idx) => {
                  const preset = MAGIAS_PRESETS.find((m) => m.nome.toLowerCase() === spellName.toLowerCase())
                  const det = MAGIAS_DETALHES[preset?.nome ?? spellName]
                  return (
                    <ItemMagiaCard
                      key={`${spellName}-${idx}`}
                      compact
                      kind="MAGIA"
                      name={spellName}
                      level={preset?.nivel ?? null}
                      damage={det?.danoOuCura ?? null}
                      subtitle={
                        preset
                          ? `${preset.nivel === 0 ? 'Truque' : `${preset.nivel}º Círculo`} · ${preset.escola}`
                          : 'Magia'
                      }
                      description={det?.descricao ?? 'Magia anotada no grimório do personagem.'}
                    />
                  )
                })}
            </div>
          </section>
        )}

      {template ? (
        template.fields.sections.map((section) => (
          <Card key={section.key}>
            <CardHeader>
              <CardTitle className="text-base">{section.label}</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {section.fields.map((field) => (
                <div key={field.key} className="flex flex-col">
                  <span className="text-xs text-muted-foreground">{field.label}</span>
                  <span className="text-sm">{displayValue(sheet.values[field.key])}</span>
                </div>
              ))}
            </CardContent>
          </Card>
        ))
      ) : (
        <Card>
          <CardContent className="flex flex-col gap-2 py-4">
            {Object.entries(sheet.values).map(([key, value]) => (
              <div key={key} className="flex justify-between gap-4 text-sm">
                <span className="text-muted-foreground">{key}</span>
                <span>{displayValue(value)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <SheetShareDialog
        sheet={sharingOpen ? { id: sheet.id, name: sheet.name } : null}
        onClose={() => setSharingOpen(false)}
      />
    </div>
  )
}
