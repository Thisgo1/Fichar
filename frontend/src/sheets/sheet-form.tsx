import { useState, type FormEvent } from 'react'
import { Sparkles, Wand2 } from 'lucide-react'
import type { SheetTemplateDto, TemplateField } from './types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const ABILITY_KEYS = new Set(['strength', 'dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma'])

function formatMod(raw: string): string | null {
  const n = Number(raw)
  if (!raw || Number.isNaN(n)) return null
  const mod = Math.floor((n - 10) / 2)
  return mod >= 0 ? `+${mod}` : `${mod}`
}

interface ArquetipoPreset {
  label: string
  name: string
  values: Record<string, string>
}

const ARQUETIPOS: ArquetipoPreset[] = [
  {
    label: 'Guerreiro',
    name: 'Kaelen Valor',
    values: {
      species: 'Humano',
      race: 'Humano',
      class: 'Guerreiro',
      subclass: 'Campeão',
      level: '1',
      background: 'Soldado',
      originFeat: 'Atacante Selvagem',
      strength: '16',
      dexterity: '14',
      constitution: '14',
      intelligence: '10',
      wisdom: '12',
      charisma: '8',
      hitPointsMax: '12',
      armorClass: '16',
      speed: '9',
      proficiencyBonus: '2',
      weaponMastery: 'Espada Longa (Drenar), Arco Longo (Lentidão)',
      equipment: 'Cota de Malha, Espada Longa, Escudo, Arco Longo',
    },
  },
  {
    label: 'Mago',
    name: 'Lyra Arcanis',
    values: {
      species: 'Elfo',
      race: 'Elfo',
      class: 'Mago',
      subclass: 'Evocador',
      level: '1',
      background: 'Sábio',
      originFeat: 'Iniciado em Magia',
      strength: '8',
      dexterity: '14',
      constitution: '13',
      intelligence: '16',
      wisdom: '12',
      charisma: '10',
      hitPointsMax: '7',
      armorClass: '12',
      speed: '9',
      proficiencyBonus: '2',
      equipment: 'Grimório, Foco Arcano, Adaga',
    },
  },
  {
    label: 'Ladino',
    name: 'Vex Sombra',
    values: {
      species: 'Halfling',
      race: 'Halfling',
      class: 'Ladino',
      subclass: 'Assassino',
      level: '1',
      background: 'Criminoso',
      originFeat: 'Alerta',
      strength: '8',
      dexterity: '16',
      constitution: '14',
      intelligence: '12',
      wisdom: '13',
      charisma: '10',
      hitPointsMax: '10',
      armorClass: '14',
      speed: '9',
      proficiencyBonus: '2',
      weaponMastery: 'Adaga (Ágil), Espada Curta (Afligir)',
      equipment: 'Armadura de Couro, 2 Adagas, Espada Curta, Ferramentas de Ladrão',
    },
  },
  {
    label: 'Clérigo',
    name: 'Aldric Solis',
    values: {
      species: 'Anão',
      race: 'Anão',
      class: 'Clérigo',
      subclass: 'Domínio da Vida',
      level: '1',
      background: 'Acólito',
      originFeat: 'Iniciado em Magia',
      strength: '14',
      dexterity: '10',
      constitution: '14',
      intelligence: '8',
      wisdom: '16',
      charisma: '12',
      hitPointsMax: '10',
      armorClass: '16',
      speed: '9',
      proficiencyBonus: '2',
      equipment: 'Brunea, Escudo, Maça, Símbolo Sagrado',
    },
  },
  {
    label: 'Gunner (Zaman)',
    name: 'Cassian Flint',
    values: {
      species: 'Humano',
      race: 'Humano',
      class: 'Gunner (Zaman)',
      subclass: "Deadeye's Creed",
      level: '1',
      background: 'Andarilho',
      originFeat: 'Alerta',
      strength: '10',
      dexterity: '16',
      constitution: '14',
      intelligence: '12',
      wisdom: '14',
      charisma: '8',
      hitPointsMax: '10',
      armorClass: '15',
      speed: '9',
      proficiencyBonus: '2',
      weaponMastery: 'Revolver (Reload 6), Rifle (Reload 4)',
      equipment: 'Couro Batido, Revolver (Zaman), Munição, Kit de Ferramentas',
    },
  },
]

export interface SheetFormSubmit {
  name: string
  values: Record<string, unknown>
}

interface SheetFormProps {
  template: SheetTemplateDto
  initialName?: string
  initialValues?: Record<string, unknown>
  onSubmit: (submit: SheetFormSubmit) => void
  disabled?: boolean
}

function toInputString(value: unknown): string {
  if (value === undefined || value === null) return ''
  return String(value)
}

function FieldInput({
  field,
  value,
  onChange,
}: {
  field: TemplateField
  value: string
  onChange: (value: string) => void
}) {
  const id = `field-${field.key}`
  const common = { id, value, onChange: (e: { target: { value: string } }) => onChange(e.target.value) }

  if (field.type === 'checkbox') {
    return (
      <input
        id={id}
        type="checkbox"
        className="h-4 w-4 accent-primary"
        checked={value === 'true'}
        onChange={(e) => onChange(e.target.checked ? 'true' : '')}
      />
    )
  }

  if (field.type === 'checklist') {
    const selected = value ? value.split(',') : []
    return (
      <div className="flex flex-wrap gap-3" role="group" aria-label={field.label}>
        {(field.options ?? []).map((option) => {
          const optionId = `field-${field.key}-${option}`
          return (
            <div key={option} className="flex items-center gap-1">
              <input
                id={optionId}
                type="checkbox"
                aria-label={`${field.label}: ${option}`}
                className="h-4 w-4 accent-primary"
                checked={selected.includes(option)}
                onChange={(e) => {
                  const next = e.target.checked
                    ? [...selected, option]
                    : selected.filter((o) => o !== option)
                  onChange(next.join(','))
                }}
              />
              <Label htmlFor={optionId} className="font-normal">
                {option}
              </Label>
            </div>
          )
        })}
      </div>
    )
  }

  if (field.type === 'textarea') {
    return (
      <textarea
        {...common}
        rows={3}
        className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
      />
    )
  }

  if (field.type === 'select') {
    return (
      <select
        {...common}
        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground"
      >
        <option value="">—</option>
        {field.options?.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    )
  }

  return (
    <Input
      {...common}
      type={field.type === 'number' ? 'number' : 'text'}
      min={field.min}
      max={field.max}
      required={field.required}
    />
  )
}

export function SheetForm({ template, initialName = '', initialValues = {}, onSubmit, disabled }: SheetFormProps) {
  const [name, setName] = useState(initialName)
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const section of template.fields.sections) {
      for (const field of section.fields) {
        initial[field.key] = toInputString(initialValues[field.key])
      }
    }
    return initial
  })

  function setField(key: string, value: string): void {
    setValues((prev) => ({ ...prev, [key]: value }))
  }

  function buildValues(): Record<string, unknown> {
    const result: Record<string, unknown> = {}
    for (const section of template.fields.sections) {
      for (const field of section.fields) {
        const raw = values[field.key]
        if (field.type === 'checkbox') {
          result[field.key] = raw === 'true'
          continue
        }
        if (field.type === 'checklist') {
          const arr = raw ? raw.split(',').filter(Boolean) : []
          if (arr.length > 0) result[field.key] = arr
          continue
        }
        if (raw === '' || raw === undefined) continue
        result[field.key] = field.type === 'number' ? Number(raw) : raw
      }
    }
    return result
  }

  function handleSubmit(event: FormEvent): void {
    event.preventDefault()
    onSubmit({ name, values: buildValues() })
  }

  function applyArquetipo(preset: ArquetipoPreset): void {
    if (!name.trim()) setName(preset.name)
    setValues((prev) => {
      const next = { ...prev }
      for (const [k, v] of Object.entries(preset.values)) {
        if (k in next || template.fields.sections.some((s) => s.fields.some((f) => f.key === k))) {
          next[k] = v
        }
      }
      return next
    })
  }

  function applyStandardArray(): void {
    setValues((prev) => ({
      ...prev,
      strength: '15',
      dexterity: '14',
      constitution: '13',
      intelligence: '12',
      wisdom: '10',
      charisma: '8',
      level: prev.level || '1',
      proficiencyBonus: prev.proficiencyBonus || '2',
    }))
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {template.kind === 'PERSONAGEM' && !initialName && (
        <Card className="glass animate-card-in">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              <Wand2 className="h-4 w-4 text-primary" />
              Preenchimento rápido (opcional)
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" variant="secondary" onClick={applyStandardArray}>
              <Sparkles className="mr-1.5 h-3.5 w-3.5" />
              Standard Array (15, 14, 13, 12, 10, 8)
            </Button>
            {ARQUETIPOS.map((arq) => (
              <Button
                key={arq.label}
                type="button"
                size="sm"
                variant="outline"
                onClick={() => applyArquetipo(arq)}
              >
                {arq.label}
              </Button>
            ))}
          </CardContent>
        </Card>
      )}

      <Card className="glass animate-card-in">
        <CardHeader>
          <CardTitle>Personagem</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-2">
            <Label htmlFor="character-name">Nome do personagem</Label>
            <Input
              id="character-name"
              value={name}
              required
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Gandalf"
            />
          </div>
        </CardContent>
      </Card>

      {template.fields.sections.map((section) => (
        <Card key={section.key} className="glass animate-card-in">
          <CardHeader>
            <CardTitle>{section.label}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {section.fields.map((field) => {
              const mod = ABILITY_KEYS.has(field.key) ? formatMod(values[field.key] ?? '') : null
              return (
                <div key={field.key} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between">
                    <Label htmlFor={`field-${field.key}`}>
                      {field.label}
                      {field.required && <span className="text-destructive"> *</span>}
                    </Label>
                    {mod && (
                      <span className="rounded bg-primary/15 px-1.5 py-0.5 text-xs font-semibold text-primary">
                        {mod}
                      </span>
                    )}
                  </div>
                  <FieldInput field={field} value={values[field.key] ?? ''} onChange={(v) => setField(field.key, v)} />
                </div>
              )
            })}
          </CardContent>
        </Card>
      ))}

      <Button type="submit" disabled={disabled} className="self-start">
        Salvar ficha
      </Button>
    </form>
  )
}
