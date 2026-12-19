import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getSheet, listTemplates } from '../lib/sheets-api'
import { ApiError } from '../lib/api'
import { SHEET_KIND_LABELS, type SheetDto, type SheetTemplateDto } from '../sheets/types'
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
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-xs font-semibold uppercase text-muted-foreground">
            {SHEET_KIND_LABELS[sheet.kind]}
          </span>
          <h2 className="text-xl font-bold">{sheet.name}</h2>
        </div>
        <div className="flex items-center gap-4">
          {sheet.owner && (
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
    </div>
  )
}
