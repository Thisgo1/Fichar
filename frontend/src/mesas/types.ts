export type Papel = 'MESTRE' | 'JOGADOR'

export interface FichaResumoDto {
  id: string
  name: string
  race?: string
  class?: string
  level?: number
}

export interface MembroDto {
  id: string
  userId: string
  userName: string
  role: Papel
  sheet: FichaResumoDto
}

export interface MesaDto {
  id: string
  name: string
  ownerId: string
  inviteCode?: string
  role: Papel
  members: MembroDto[]
  createdAt: string
  updatedAt: string
}

export interface MesaSummaryDto {
  id: string
  name: string
  role: Papel
  memberCount: number
  updatedAt: string
}

export interface ConvitePreviewDto {
  mesaId: string
  name: string
  ownerName: string
  memberCount: number
  role: 'MESTRE' | 'JOGADOR' | 'VISITANTE'
}
