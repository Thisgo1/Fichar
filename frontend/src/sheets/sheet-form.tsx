import { useState, type FormEvent } from 'react'
import type { SheetTemplateDto, TemplateField } from './types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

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

  if (field.type === 'textarea') {
    return (
      <textarea
        {...common}
        rows={3}
        className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm"
      />
    )
  }

  if (field.type === 'select') {
    return (
      <select
        {...common}
        className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm"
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

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <Card>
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
        <Card key={section.key}>
          <CardHeader>
            <CardTitle>{section.label}</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {section.fields.map((field) => (
              <div key={field.key} className="flex flex-col gap-2">
                <Label htmlFor={`field-${field.key}`}>
                  {field.label}
                  {field.required && <span className="text-destructive"> *</span>}
                </Label>
                <FieldInput field={field} value={values[field.key] ?? ''} onChange={(v) => setField(field.key, v)} />
              </div>
            ))}
          </CardContent>
        </Card>
      ))}

      <Button type="submit" disabled={disabled} className="self-start">
        Salvar ficha
      </Button>
    </form>
  )
}
