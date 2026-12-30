import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Share2 } from 'lucide-react'
import { ItemMagiaCard } from '@/components/item-magia-card'
import { PixelAvatarCanvas } from '@/components/pixel-avatar-canvas'
import type { CharacterBuild } from '@/data/pixel-creator-assets'
import { deleteSheet, listSheets } from '../lib/sheets-api'
import { SHEET_KIND_LABELS, type SheetDto, type SheetKind } from '../sheets/types'
import { SheetShareDialog } from '@/components/sheet-share-dialog'
import { Button, buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CardGridSkeleton, LoadingStatus, SkeletonContainer } from '@/components/ui/skeleton'

function summary(sheet: SheetDto): string {
  const { race, class: cls, level } = sheet.values as {
    race?: string
    class?: string
    level?: number
  }
  return [race, cls && `${cls} (nível ${level ?? '?'})`].filter(Boolean).join(' · ')
}

const TABS: Array<{ value: 'TODAS' | SheetKind; label: string }> = [
  { value: 'TODAS', label: 'Todas' },
  { value: 'PERSONAGEM', label: 'Personagens' },
  { value: 'MONSTRO', label: 'Monstros' },
  { value: 'NPC', label: 'NPCs' },
  { value: 'ITEM', label: 'Itens' },
  { value: 'FAMILIAR', label: 'Familiares' },
  { value: 'MAGIA', label: 'Magias' },
]

export function SheetsPage() {
  const [sheets, setSheets] = useState<SheetDto[] | null>(null)
  const [kindFilter, setKindFilter] = useState<'TODAS' | SheetKind>('TODAS')
  const [sharingSheet, setSharingSheet] = useState<{ id: string; name: string } | null>(null)

  useEffect(() => {
    listSheets().then(setSheets)
  }, [])

  async function handleDelete(sheet: SheetDto): Promise<void> {
    if (!window.confirm(`Excluir a ficha "${sheet.name}"?`)) return
    await deleteSheet(sheet.id)
    setSheets(await listSheets())
  }

  const isLoading = sheets === null
  const visiveis =
    sheets === null
      ? []
      : kindFilter === 'TODAS'
        ? sheets
        : sheets.filter((s) => s.kind === kindFilter)

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <LoadingStatus loading={isLoading} message="Carregando fichas..." />
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold">Minhas fichas</h2>
        <Link to="/sheets/new" className={buttonVariants()}>
          Nova ficha
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((tab) => (
          <Button
            key={tab.value}
            size="sm"
            variant={kindFilter === tab.value ? 'default' : 'outline'}
            onClick={() => setKindFilter(tab.value)}
            disabled={isLoading}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {isLoading ? (
        <SkeletonContainer>
          <CardGridSkeleton count={6} showAvatar />
        </SkeletonContainer>
      ) : sheets.length === 0 ? (
        <p className="text-muted-foreground">
          Nenhuma ficha ainda. Crie sua primeira ficha de personagem!
        </p>
      ) : visiveis.length === 0 ? (
        <p className="text-muted-foreground">Nenhuma ficha deste tipo ainda.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {visiveis.map((sheet) => {
            const isOwner = sheet.owner !== false
            const canEdit = isOwner || Boolean(sheet.canEdit)

            const actionButtons = (
              <div className="flex flex-wrap gap-2">
                <Link to={`/sheets/${sheet.id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                  Ver
                </Link>
                {canEdit && (
                  <Link to={`/sheets/${sheet.id}/edit`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                    Editar
                  </Link>
                )}
                {isOwner && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSharingSheet({ id: sheet.id, name: sheet.name })}
                  >
                    <Share2 className="mr-1 h-3.5 w-3.5" />
                    Compartilhar
                  </Button>
                )}
                {isOwner && (
                  <Button variant="ghost" size="sm" onClick={() => handleDelete(sheet)}>
                    Excluir
                  </Button>
                )}
              </div>
            )

            if (sheet.kind === 'ITEM' || sheet.kind === 'MAGIA') {
              const v = sheet.values as {
                itemType?: string
                rarity?: string
                damage?: string
                illustration?: string
                weight?: number
                properties?: string
                notes?: string
                level?: number
                school?: string
                description?: string
              }
              const subtitle =
                sheet.kind === 'ITEM'
                  ? [
                      v.itemType,
                      v.rarity && v.rarity !== 'Nenhum' ? v.rarity : '',
                      typeof v.weight === 'number' && v.weight > 0 ? `${v.weight} lb` : '',
                    ]
                      .filter(Boolean)
                      .join(' · ')
                  : [
                      typeof v.level === 'number' ? (v.level === 0 ? 'Truque' : `${v.level}º Círculo`) : '',
                      v.school,
                    ]
                      .filter(Boolean)
                      .join(' · ')
              const desc =
                sheet.kind === 'ITEM'
                  ? [v.properties, v.notes].filter(Boolean).join(' — ')
                  : v.description

              return (
                <ItemMagiaCard
                  key={sheet.id}
                  kind={sheet.kind}
                  name={sheet.name}
                  damage={v.damage ?? null}
                  illustration={v.illustration ?? null}
                  level={sheet.kind === 'MAGIA' ? (v.level ?? null) : null}
                  rarity={sheet.kind === 'ITEM' ? (v.rarity ?? null) : null}
                  subtitle={subtitle || undefined}
                  description={desc}
                  badges={
                    <>
                      <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-semibold uppercase text-secondary-foreground">
                        {SHEET_KIND_LABELS[sheet.kind]}
                      </span>
                      {!isOwner && (
                        <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                          {sheet.sharedByName ? `Compartilhada por ${sheet.sharedByName}` : 'Compartilhada'}
                        </span>
                      )}
                    </>
                  }
                  footer={actionButtons}
                />
              )
            }

            const rawPixelAvatar = (sheet.values as { pixelAvatar?: Partial<CharacterBuild> }).pixelAvatar
            const pixelAvatar =
              rawPixelAvatar && typeof rawPixelAvatar === 'object' ? rawPixelAvatar : null
            return (
              <Card key={sheet.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase text-muted-foreground">
                          {SHEET_KIND_LABELS[sheet.kind]}
                        </span>
                        {!isOwner && (
                          <span className="rounded-md bg-primary/10 px-2 py-0.5 text-[11px] font-medium text-primary">
                            {sheet.sharedByName ? `Compartilhada por ${sheet.sharedByName}` : 'Compartilhada'}
                          </span>
                        )}
                      </div>
                      <CardTitle className="mt-1 truncate">{sheet.name}</CardTitle>
                    </div>
                    {pixelAvatar && (
                      <PixelAvatarCanvas
                        build={pixelAvatar}
                        className="size-12 shrink-0 rounded-xl border border-border/60 bg-slate-950/30"
                      />
                    )}
                  </div>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <p className="text-sm text-muted-foreground">{summary(sheet) || 'Sem detalhes'}</p>
                  {actionButtons}
                </CardContent>
              </Card>
            )
          })}
        </div>
      )}

      <SheetShareDialog sheet={sharingSheet} onClose={() => setSharingSheet(null)} />
    </div>
  )
}
