export type SheetKind = 'PERSONAGEM' | 'MONSTRO' | 'NPC' | 'ITEM' | 'FAMILIAR' | 'MAGIA'

export const SHEET_KIND_LABELS: Record<SheetKind, string> = {
  PERSONAGEM: 'Personagem',
  MONSTRO: 'Monstro',
  NPC: 'NPC',
  ITEM: 'Item',
  FAMILIAR: 'Familiar',
  MAGIA: 'Magia',
}

export interface TemplateField {
  key: string
  label: string
  type: 'text' | 'number' | 'textarea' | 'select' | 'checkbox' | 'checklist'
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
  kind: SheetKind
  fields: TemplateFields
}

export interface SheetMesaNivelDto {
  mesaId: string
  mesaName: string
  nivel: number
}

export interface SheetDto {
  id: string
  kind: SheetKind
  name: string
  templateId: string
  parentId?: string | null
  mesaNivel?: SheetMesaNivelDto | null
  values: Record<string, unknown>
  owner?: boolean
  canEdit?: boolean
  sharedByName?: string | null
  createdAt: string
  updatedAt: string
}

export interface SheetShareDto {
  id: string
  sheetId: string
  userId: string
  userName: string
  userEmail: string
  canEdit: boolean
  createdAt: string
}
