import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Share2 } from 'lucide-react'
import { getSheet, listTemplates } from '../lib/sheets-api'
import { ApiError } from '../lib/api'
import { SHEET_KIND_LABELS, type SheetDto, type SheetTemplateDto } from '../sheets/types'
import { PixelAvatarCanvas } from '@/components/pixel-avatar-canvas'
import type { CharacterBuild } from '@/data/pixel-creator-assets'
import { SheetShareDialog } from '@/components/sheet-share-dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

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
    return <p className="text-muted-foreground">Carregando...</p>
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
