import { apiFetch } from './api'
import type { ConvitePreviewDto, MembroDto, MesaDto, MesaSummaryDto } from '../mesas/types'

export function createMesa(input: { name: string; nivel?: number | null }): Promise<MesaDto> {
  return apiFetch<MesaDto>('/mesas', { method: 'POST', body: input })
}

export function listMesas(): Promise<MesaSummaryDto[]> {
  return apiFetch<MesaSummaryDto[]>('/mesas')
}

export function getMesa(id: string): Promise<MesaDto> {
  return apiFetch<MesaDto>(`/mesas/${id}`)
}

export function getConvitePreview(code: string): Promise<ConvitePreviewDto> {
  return apiFetch<ConvitePreviewDto>(`/mesas/convite/${encodeURIComponent(code)}`)
}

export function joinMesa(mesaId: string, input: { sheetId: string; code?: string }): Promise<MembroDto> {
  return apiFetch<MembroDto>(`/mesas/${mesaId}/membros`, { method: 'POST', body: input })
}

export function regenerarInvite(id: string): Promise<MesaDto> {
  return apiFetch<MesaDto>(`/mesas/${id}/regenerar-convite`, { method: 'POST' })
}

export function removeMember(mesaId: string, userId: string): Promise<void> {
  return apiFetch<void>(`/mesas/${mesaId}/membros/${userId}`, { method: 'DELETE' })
}

export function renameMesa(id: string, name: string): Promise<MesaDto> {
  return apiFetch<MesaDto>(`/mesas/${id}`, { method: 'PATCH', body: { name } })
}

export function updateMesaNivel(id: string, nivel: number | null): Promise<MesaDto> {
  return apiFetch<MesaDto>(`/mesas/${id}`, { method: 'PATCH', body: { nivel } })
}

export function deleteMesa(id: string): Promise<void> {
  return apiFetch<void>(`/mesas/${id}`, { method: 'DELETE' })
}
