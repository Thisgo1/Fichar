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

export interface CombatenteDto {
  id: string
  tipo: 'MEMBRO' | 'FAMILIAR' | 'MONSTRO'
  membroId: string | null
  sheetId: string | null
  nome: string
  iniciativa: number
  hpMax: number
  hpAtual: number
  hpTemp: number
  ca: number | null
  dex: number
  condicoes: string[]
  posicionado: boolean
  ordem: number
}

export interface MembroAoVivoDto {
  id: string
  userId: string
  userName: string
  role: Papel
  sheetId: string
  nome: string
  hpMax: number
  hpAtual: number
  hpTemp: number
  ca: number | null
  dex: number
  condicoes: string[]
  deathSaves: { sucessos: number; falhas: number }
  familiares: CombatenteDto[]
}

export interface MesaEventoDto {
  id: string
  tipo: string
  texto: string
  createdAt: string
}

export interface MesaAoVivoDto {
  id: string
  name: string
  role: Papel
  combateAtivo: boolean
  rodada: number
  turnoAtual: number
  membros: MembroAoVivoDto[]
  monstros: CombatenteDto[]
  iniciativa: CombatenteDto[]
  eventos: MesaEventoDto[]
}
