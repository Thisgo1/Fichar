import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createSheet, getSheet, listTemplates, updateSheet } from '../lib/sheets-api'
import { ApiError } from '../lib/api'
import { SheetForm, type SheetFormSubmit } from '../sheets/sheet-form'
import type { SheetDto, SheetTemplateDto } from '../sheets/types'

export function SheetFormPage() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const [template, setTemplate] = useState<SheetTemplateDto | null>(null)
  const [sheet, setSheet] = useState<SheetDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    listTemplates().then(([first]) => {
      if (!first) {
        setError('Nenhum template de ficha disponível. Rode o seed do banco.')
      }
      setTemplate(first ?? null)
    })

    if (id) {
      getSheet(id).then(setSheet).catch(() => setError('Ficha não encontrada.'))
    }
  }, [id])

  async function handleSubmit({ name, values }: SheetFormSubmit): Promise<void> {
    if (!template) return
    setError(null)
    setSaving(true)
    try {
      if (sheet) {
        await updateSheet(sheet.id, { name, values })
      } else {
        await createSheet({ name, templateId: template.id, values })
      }
      navigate('/sheets')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao salvar a ficha.')
    } finally {
      setSaving(false)
    }
  }

  if (!template) {
    return <p className="text-muted-foreground">{error ?? 'Carregando template...'}</p>
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <h2 className="text-xl font-bold">{sheet ? `Editar: ${sheet.name}` : 'Nova ficha'}</h2>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <SheetForm
        template={template}
        initialName={sheet?.name}
        initialValues={sheet?.values}
        onSubmit={handleSubmit}
        disabled={saving}
      />
    </div>
  )
}
