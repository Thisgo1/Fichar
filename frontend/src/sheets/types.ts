export interface TemplateField {
  key: string
  label: string
  type: 'text' | 'number' | 'textarea' | 'select'
  required?: boolean
  min?: number
  max?: number
  options?: string[]
}

export interface TemplateSection {
  key: string
  label: string
  fields: TemplateField[]
}

export interface TemplateFields {
  sections: TemplateSection[]
}

export interface SheetTemplateDto {
  id: string
  name: string
  system: string
  fields: TemplateFields
}

export interface SheetDto {
  id: string
  name: string
  templateId: string
  values: Record<string, unknown>
  owner?: boolean
  createdAt: string
  updatedAt: string
}
