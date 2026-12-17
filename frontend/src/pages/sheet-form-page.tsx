import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { createSheet, getSheet, listSheets, listTemplates, updateSheet } from '../lib/sheets-api'
import { ApiError } from '../lib/api'
import { SheetForm, type SheetFormSubmit } from '../sheets/sheet-form'
import { SHEET_KIND_LABELS, type SheetDto, type SheetTemplateDto } from '../sheets/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'

export function SheetFormPage() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const [templates, setTemplates] = useState<SheetTemplateDto[] | null>(null)
  const [template, setTemplate] = useState<SheetTemplateDto | null>(null)
  const [sheet, setSheet] = useState<SheetDto | null>(null)
  const [parents, setParents] = useState<SheetDto[]>([])
  const [parentId, setParentId] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (id) {
      Promise.all([getSheet(id), listTemplates()])
        .then(([s, ts]) => {
          setTemplates(ts)
          setSheet(s)
          setTemplate(ts.find((t) => t.id === s.templateId) ?? null)
          if (!ts.some((t) => t.id === s.templateId)) {
            setError('Template desta ficha não está mais disponível.')
          }
        })
        .catch(() => setError('Ficha não encontrada.'))
    } else {
      listTemplates().then(setTemplates).catch(() => setError('Não foi possível carregar os templates.'))
    }
  }, [id])

  useEffect(() => {
    if (template?.kind === 'FAMILIAR') {
      listSheets('PERSONAGEM').then(setParents).catch(() => setParents([]))
    }
  }, [template])

  async function handleSubmit({ name, values }: SheetFormSubmit): Promise<void> {
    if (!template) return
    if (template.kind === 'FAMILIAR' && !parentId) {
      setError('Escolha o personagem dono deste familiar.')
      return
    }
    setError(null)
    setSaving(true)
    try {
      if (sheet) {
        await updateSheet(sheet.id, {
          name,
          values,
          ...(sheet.kind === 'FAMILIAR' ? { parentId } : {}),
        })
      } else {
        await createSheet({
          name,
          templateId: template.id,
          values,
          ...(template.kind === 'FAMILIAR' ? { parentId } : {}),
        })
      }
      navigate('/sheets')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro ao salvar a ficha.')
    } finally {
      setSaving(false)
    }
  }

  if (!templates) {
    return <p className="text-muted-foreground">{error ?? 'Carregando templates...'}</p>
  }

  // Modo edição sem template resolvido: erro, não catálogo
  if (id && !template) {
    return <p className="text-sm text-destructive">{error ?? 'Carregando ficha...'}</p>
  }

  // Modo criação sem template escolhido: catálogo
  if (!template) {
    if (templates.length === 0) {
      return <p className="text-sm text-destructive">{error ?? 'Nenhum template de ficha disponível. Rode o seed do banco.'}</p>
    }
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
        <h2 className="text-xl font-bold">Nova ficha</h2>
        <p className="text-sm text-muted-foreground">Escolha o modelo da ficha:</p>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {templates.map((t) => (
            <Card
              key={t.id}
              role="button"
              tabIndex={0}
              className="cursor-pointer transition-shadow hover:shadow-md"
              onClick={() => setTemplate(t)}
              onKeyDown={(e) => e.key === 'Enter' && setTemplate(t)}
            >
              <CardHeader>
                <CardTitle className="text-base">{t.name}</CardTitle>
                <CardDescription>
                  <span>{SHEET_KIND_LABELS[t.kind]}</span> · <span>{t.system}</span>
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <h2 className="text-xl font-bold">
        {sheet ? `Editar: ${sheet.name}` : `Nova ficha · ${SHEET_KIND_LABELS[template.kind]}`}
      </h2>
      {error && <p className="text-sm text-destructive">{error}</p>}

      {template.kind === 'FAMILIAR' && (
        <Card>
          <CardContent className="flex flex-col gap-2 py-4">
            <Label htmlFor="personagem-pai">Personagem dono</Label>
            {parents.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Você ainda não tem personagens. Crie um Personagem primeiro.
              </p>
            ) : (
              <select
                id="personagem-pai"
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
              >
                <option value="">—</option>
                {parents.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
          </CardContent>
        </Card>
      )}

      <SheetForm
        key={template.id}
        template={template}
        initialName={sheet?.name}
        initialValues={sheet?.values}
        onSubmit={handleSubmit}
        disabled={saving}
      />

      <Button variant="outline" className="self-start" onClick={() => (template && !sheet ? setTemplate(null) : navigate('/sheets'))}>
        {sheet ? 'Voltar para as fichas' : 'Trocar modelo'}
      </Button>
    </div>
  )
}
