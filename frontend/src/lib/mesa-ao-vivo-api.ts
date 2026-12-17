import { apiFetch } from './api'
import type { MesaAoVivoDto } from '../mesas/types'

export function getMesaAoVivo(mesaId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo`)
}

export function aplicarDanoCura(
  mesaId: string,
  input: {
    alvoTipo: 'MEMBRO' | 'COMBATENTE'
    alvoId: string
    tipo: 'dano' | 'cura' | 'hpTemp'
    valor: number
    ator?: string
    motivo?: string | null
  },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/dano-cura`, {
    method: 'POST',
    body: input,
  })
}

export function toggleCondicao(
  mesaId: string,
  input: { alvoTipo: 'MEMBRO' | 'COMBATENTE'; alvoId: string; condicao: string },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/condicoes`, {
    method: 'POST',
    body: input,
  })
}

export function cycleDeathSave(
  mesaId: string,
  input: { membroId: string; campo: 'sucessos' | 'falhas' },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/death-saves`, {
    method: 'POST',
    body: input,
  })
}

export function addMonstro(
  mesaId: string,
  input: { sheetId: string } | { nome: string; hpMax: number; ca?: number; dex?: number },
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/monstros`, {
    method: 'POST',
    body: input,
  })
}

export function toggleMonstroPosicionado(
  mesaId: string,
  combatenteId: string,
  posicionado: boolean,
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/monstros/${combatenteId}`, {
    method: 'PATCH',
    body: { posicionado },
  })
}

export function removeMonstro(mesaId: string, combatenteId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/monstros/${combatenteId}`, {
    method: 'DELETE',
  })
}

export function rolarIniciativa(mesaId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/iniciativa/rolar`, { method: 'POST' })
}

export function editarIniciativa(
  mesaId: string,
  combatenteId: string,
  iniciativa: number,
): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/iniciativa/${combatenteId}`, {
    method: 'PATCH',
    body: { iniciativa },
  })
}

export function proximoTurno(mesaId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/iniciativa/proximo-turno`, {
    method: 'POST',
  })
}

export function encerrarIniciativa(mesaId: string): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/iniciativa/encerrar`, {
    method: 'POST',
  })
}

export function aplicarDescanso(mesaId: string, tipo: 'CURTO' | 'LONGO'): Promise<MesaAoVivoDto> {
  return apiFetch<MesaAoVivoDto>(`/mesas/${mesaId}/ao-vivo/descanso`, {
    method: 'POST',
    body: { tipo },
  })
}
