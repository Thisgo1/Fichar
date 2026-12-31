import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, ChevronDown, ChevronUp, Palette, PawPrint, Skull, Sparkles, Sword, User, Users } from 'lucide-react'
import { createSheet, getSheet, listSheets, listTemplates, updateSheet } from '../lib/sheets-api'
import { ApiError } from '../lib/api'
import { SheetForm, type SheetFormSubmit } from '../sheets/sheet-form'
import { SHEET_KIND_LABELS, type SheetDto, type SheetKind, type SheetTemplateDto } from '../sheets/types'
import { PixelCharacterBuilder } from '@/components/pixel-character-builder'
import { DEFAULT_CHARACTER_BUILD, type CharacterBuild } from '@/data/pixel-creator-assets'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingStatus, SkeletonContainer } from '@/components/ui/skeleton'
import { Label } from '@/components/ui/label'

function kindIcon(kind: SheetKind) {
  switch (kind) {
    case 'PERSONAGEM':
      return <User className="h-4 w-4 text-primary" />
    case 'MONSTRO':
      return <Skull className="h-4 w-4 text-rose-500" />
    case 'NPC':
      return <Users className="h-4 w-4 text-amber-500" />
    case 'FAMILIAR':
      return <PawPrint className="h-4 w-4 text-emerald-500" />
    case 'ITEM':
      return <Sword className="h-4 w-4 text-sky-500" />
    case 'MAGIA':
      return <Sparkles className="h-4 w-4 text-violet-500" />
  }
}

export function SheetFormPage() {
  const { id } = useParams<{ id?: string }>()
  const navigate = useNavigate()
  const [templates, setTemplates] = useState<SheetTemplateDto[] | null>(null)
  const [template, setTemplate] = useState<SheetTemplateDto | null>(null)
  const [sheet, setSheet] = useState<SheetDto | null>(null)
  const [parents, setParents] = useState<SheetDto[]>([])
  const [parentId, setParentId] = useState('')
  const [systemFilter, setSystemFilter] = useState<string>('todos')
  const [showPixelBuilder, setShowPixelBuilder] = useState(false)
  const [pixelAvatar, setPixelAvatar] = useState<CharacterBuild>(() => {
    if (!id) {
      try {
        const saved = localStorage.getItem('fichar_pixel_creator_preset_v1')
        if (saved) {
          return { ...DEFAULT_CHARACTER_BUILD, ...(JSON.parse(saved) as Partial<CharacterBuild>) }
        }
      } catch {
        // ignore invalid storage
      }
    }
    return DEFAULT_CHARACTER_BUILD
  })
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (id) {
      Promise.all([getSheet(id), listTemplates()])
        .then(([s, ts]) => {
          setTemplates(ts)
          setSheet(s)
          setTemplate(ts.find((t) => t.id === s.templateId) ?? null)
          if (s.values && typeof s.values.pixelAvatar === 'object' && s.values.pixelAvatar !== null) {
            setPixelAvatar({ ...DEFAULT_CHARACTER_BUILD, ...(s.values.pixelAvatar as Partial<CharacterBuild>) })
          }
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

  const systems = useMemo(
    () => (templates ? Array.from(new Set(templates.map((t) => t.system))) : []),
    [templates],
  )

  const filteredTemplates = useMemo(() => {
    if (!templates) return []
    const base = systemFilter === 'todos' ? templates : templates.filter((t) => t.system === systemFilter)
    // Coloca fichas de Personagem primeiro para destaque
    return [...base].sort((a, b) => {
      if (a.kind === 'PERSONAGEM' && b.kind !== 'PERSONAGEM') return -1
      if (a.kind !== 'PERSONAGEM' && b.kind === 'PERSONAGEM') return 1
      return 0
    })
  }, [templates, systemFilter])

  async function handleSubmit({ name, values }: SheetFormSubmit): Promise<void> {
    if (!template) return
    if (template.kind === 'FAMILIAR' && !parentId) {
      setError('Escolha o personagem dono deste familiar.')
      return
    }
    setError(null)
    setSaving(true)
    const nextValues =
      template.kind === 'PERSONAGEM' || template.kind === 'NPC'
        ? { ...values, pixelAvatar }
        : values
    try {
      if (sheet) {
        await updateSheet(sheet.id, {
          name,
          values: nextValues,
          ...(sheet.kind === 'FAMILIAR' ? { parentId } : {}),
        })
      } else {
        await createSheet({
          name,
          templateId: template.id,
          values: nextValues,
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
    if (error) {
      return (
        <div className="min-h-screen p-6 text-foreground">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )
    }
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-6">
        <LoadingStatus loading message="Carregando templates..." />
        <SkeletonContainer className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-col gap-1">
              <h2 className="w-40 text-xl font-bold">Nova ficha</h2>
              <p data-skeleton-lines="1" className="w-64 text-sm">
                Escolha o modelo da ficha para começar
              </p>
            </div>
            <div className="flex gap-1.5">
              <Button type="button" size="sm">Todos</Button>
              <Button type="button" size="sm" variant="outline">D&amp;D 5e</Button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[0, 1, 2, 3].map((idx) => (
              <Card key={idx}>
                <CardHeader>
                  <CardTitle className="text-base">
                    <h3>Template de Ficha</h3>
                  </CardTitle>
                  <CardDescription>
                    <p data-skeleton-lines="1">Tipo · Sistema</p>
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
        </SkeletonContainer>
      </div>
    )
  }

  // Modo edição sem template resolvido: erro, não catálogo
  if (id && !template) {
    if (error) {
      return (
        <div className="min-h-screen p-6 text-foreground">
          <p className="text-sm text-destructive">{error}</p>
        </div>
      )
    }
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 p-6">
        <LoadingStatus loading message="Carregando ficha..." />
        <SkeletonContainer className="flex flex-col gap-4">
          <h2 className="w-52 text-xl font-bold">Editando ficha</h2>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                <h3>Informações básicas</h3>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <p data-skeleton-lines="1">Nome da ficha</p>
              <p data-skeleton-lines="2">Atributos e campos da ficha</p>
              <div className="flex gap-2">
                <Button type="button">Salvar</Button>
                <Button type="button" variant="outline">Cancelar</Button>
              </div>
            </CardContent>
          </Card>
        </SkeletonContainer>
      </div>
    )
  }

  // Modo criação sem template escolhido: catálogo
  if (!template) {
    if (templates.length === 0) {
      return (
        <div className="mx-auto max-w-6xl p-6 text-foreground">
          <p className="text-sm text-destructive">{error ?? 'Nenhum template de ficha disponível. Rode o seed do banco.'}</p>
        </div>
      )
    }
    return (
      <main className="mx-auto flex w-full max-w-[1480px] flex-col gap-4 px-3 py-4 sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">Nova ficha</h2>
              <p className="text-sm text-muted-foreground">Escolha o modelo da ficha para começar:</p>
            </div>
            {systems.length > 1 && (
              <div className="flex flex-wrap gap-1.5">
                <Button
                  size="sm"
                  variant={systemFilter === 'todos' ? 'default' : 'outline'}
                  onClick={() => setSystemFilter('todos')}
                >
                  Todos ({templates.length})
                </Button>
                {systems.map((sys) => (
                  <Button
                    key={sys}
                    size="sm"
                    variant={systemFilter === sys ? 'default' : 'outline'}
                    onClick={() => setSystemFilter(sys)}
                  >
                    {sys}
                  </Button>
                ))}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredTemplates.map((t) => (
              <Card
                key={t.id}
                role="button"
                tabIndex={0}
                className={`glass animate-card-in cursor-pointer transition-all hover:shadow-md ${
                  t.kind === 'PERSONAGEM' ? 'border-primary/40 ring-1 ring-primary/15' : ''
                }`}
                onClick={() => setTemplate(t)}
                onKeyDown={(e) => e.key === 'Enter' && setTemplate(t)}
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    {kindIcon(t.kind)}
                    {t.name}
                  </CardTitle>
                  <CardDescription>
                    <span>{SHEET_KIND_LABELS[t.kind]}</span> · <span>{t.system}</span>
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>
      </main>
    )
  }

  return (
    <main className="mx-auto flex w-full max-w-[1480px] flex-col gap-4 px-3 py-4 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => (template && !sheet ? setTemplate(null) : navigate('/sheets'))}
          >
            <ArrowLeft className="mr-1.5 h-4 w-4" />
            {sheet ? 'Voltar para as fichas' : 'Trocar modelo'}
          </Button>
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              {kindIcon(template.kind)}
              {sheet ? `Editar: ${sheet.name}` : `Nova ficha · ${SHEET_KIND_LABELS[template.kind]}`}
            </h2>
            <p className="text-xs text-muted-foreground">{template.system}</p>
          </div>
        </div>
      </div>
        {error && <p className="text-sm text-destructive">{error}</p>}

        {template.kind === 'FAMILIAR' && (
          <Card className="glass">
            <CardContent className="flex flex-col gap-2 py-4">
              <Label htmlFor="personagem-pai">Personagem dono</Label>
              {parents.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Você ainda não tem personagens. Crie um Personagem primeiro.
                </p>
              ) : (
                <select
                  id="personagem-pai"
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground"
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

        {(template.kind === 'PERSONAGEM' || template.kind === 'NPC') && (
          <Card className="glass border-primary/25">
            <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 py-4">
              <div className="flex items-center gap-2.5">
                <Palette className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle className="text-base">Aparência do Personagem (Pixel Art)</CardTitle>
                  <CardDescription>
                    Monte o bonequinho em pixel art — ele fica salvo junto com esta ficha.
                  </CardDescription>
                </div>
              </div>
              <Button
                type="button"
                variant={showPixelBuilder ? 'secondary' : 'outline'}
                size="sm"
                onClick={() => setShowPixelBuilder((prev) => !prev)}
              >
                {showPixelBuilder ? (
                  <>
                    <ChevronUp className="mr-1.5 h-4 w-4" />
                    Ocultar montador
                  </>
                ) : (
                  <>
                    <ChevronDown className="mr-1.5 h-4 w-4" />
                    Montar bonequinho
                  </>
                )}
              </Button>
            </CardHeader>
            {showPixelBuilder && (
              <CardContent className="pt-0">
                <PixelCharacterBuilder
                  value={pixelAvatar}
                  onChange={setPixelAvatar}
                  system={template.system.toLowerCase().includes('cthulhu') ? 'coc' : 'dnd'}
                />
              </CardContent>
            )}
          </Card>
        )}

        <SheetForm
          key={template.id}
          template={template}
          initialName={sheet?.name}
          initialValues={sheet?.values}
          mesaNivel={sheet?.mesaNivel}
          onSubmit={handleSubmit}
          disabled={saving}
        />

        <Button
          variant="outline"
          className="self-start"
          onClick={() => (template && !sheet ? setTemplate(null) : navigate('/sheets'))}
        >
          {sheet ? 'Voltar para as fichas' : 'Trocar modelo'}
        </Button>
      </main>
  )
}
