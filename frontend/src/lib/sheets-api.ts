import { apiFetch } from './api'
import type { SheetDto, SheetTemplateDto } from '../sheets/types'

export interface CreateSheetPayload {
  name: string
  templateId: string
  values: Record<string, unknown>
}

export interface UpdateSheetPayload {
  name?: string
  values?: Record<string, unknown>
}

export function listTemplates(): Promise<SheetTemplateDto[]> {
  return apiFetch<SheetTemplateDto[]>('/templates')
}

export function listSheets(): Promise<SheetDto[]> {
  return apiFetch<SheetDto[]>('/sheets')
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
