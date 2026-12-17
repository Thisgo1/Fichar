import { apiFetch } from './api'
import type { SheetDto, SheetKind, SheetTemplateDto } from '../sheets/types'

export interface CreateSheetPayload {
  name: string
  templateId: string
  values: Record<string, unknown>
  parentId?: string
}

export interface UpdateSheetPayload {
  name?: string
  values?: Record<string, unknown>
  parentId?: string | null
}

export function listTemplates(kind?: SheetKind): Promise<SheetTemplateDto[]> {
  return apiFetch<SheetTemplateDto[]>(kind ? `/templates?kind=${kind}` : '/templates')
}

export function listSheets(kind?: SheetKind): Promise<SheetDto[]> {
  return apiFetch<SheetDto[]>(kind ? `/sheets?kind=${kind}` : '/sheets')
}

export function getSheet(id: string): Promise<SheetDto> {
  return apiFetch<SheetDto>(`/sheets/${id}`)
}

export function createSheet(payload: CreateSheetPayload): Promise<SheetDto> {
  return apiFetch<SheetDto>('/sheets', { method: 'POST', body: payload })
}

export function updateSheet(id: string, payload: UpdateSheetPayload): Promise<SheetDto> {
  return apiFetch<SheetDto>(`/sheets/${id}`, { method: 'PUT', body: payload })
}

export function deleteSheet(id: string): Promise<void> {
  return apiFetch<void>(`/sheets/${id}`, { method: 'DELETE' })
}
