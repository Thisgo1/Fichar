import type { CharacterBuild } from '@/data/pixel-creator-assets'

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
  nivel?: number | null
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
  nivel?: number | null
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
  pixelAvatar?: Partial<CharacterBuild> | null
}

export interface MesaRecursoDto {
  id: string
  nome: string
  atual: number
  max: number
  descanso: 'CURTO' | 'LONGO'
}

export interface ItemResumoDto {
  id: string
  nome: string
  tipo: string | null
}

export interface MagiaResumoDto {
  id: string
  nome: string
  nivel: number
  escola: string
}

export interface AcaoPadraoDto {
  nome: string
  bonusAtaque: number
  formulaDano: string
}

export interface MembroItemDto {
  id: string
  sheetId: string | null
  nome: string
  tipo: string
  quantidade: number
  equipado: boolean
  sintonizado: boolean
  notas: string | null
}

export interface MembroMagiaDto {
  id: string
  sheetId: string | null
  nome: string
  nivel: number
  escola: string
  preparada: boolean
  alcance: string | null
  descricao: string | null
}

export interface MembroAoVivoDto {
  id: string
  combatenteId?: string | null
  iniciativa?: number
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
  recursos?: MesaRecursoDto[]
  equipamentoTexto?: string | null
  pixelAvatar?: Partial<CharacterBuild> | null
  itens?: ItemResumoDto[]
  magias?: MagiaResumoDto[]
  inventario?: MembroItemDto[]
  grimorio?: MembroMagiaDto[]
  acoesPadrao?: AcaoPadraoDto[]
}

export interface MesaEventoDto {
  id: string
  tipo: string
  texto: string
  createdAt: string
}

export interface MesaMapaResumoDto {
  id: string
  nome: string
  presetId: string | null
  hasCustomImage: boolean
  larguraCols: number
  alturaRows: number
  ativo: boolean
  updatedAt: string
}

export interface MapaPosicaoDto {
  combatenteId: string
  col: number
  row: number
  tamanho: number
  visivel: boolean
}

export interface MapaPingDto {
  col: number
  row: number
  autorNome: string
  cor: string
  timestamp: number
}

export interface MapaAreaDto {
  id: string
  tipo: 'circulo' | 'cone' | 'linha' | 'cubo'
  origemCol: number
  origemRow: number
  alvoCol: number
  alvoRow: number
  cor: string
  label?: string
  autorId: string
  autorNome: string
}

export type MapaObjetoTipo = 'porta' | 'bau' | 'armadilha' | 'tocha' | 'nota' | 'portal'

export interface MapaObjetoDto {
  id: string
  tipo: MapaObjetoTipo
  col: number
  row: number
  nome: string
  visivel: boolean
  aberto: boolean
  nota?: string | null
  raioLuz: number
}

export interface MesaMapaDetalheDto {
  id: string
  nome: string
  presetId: string | null
  hasCustomImage: boolean
  larguraCols: number
  alturaRows: number
  escalaMetros: number
  gridVisivel: boolean
  gridOpacidade: number
  ativo: boolean
  fogAtivo: boolean
  fogOcultas: string[]
  ultimoPing: MapaPingDto | null
  marcadoresArea: MapaAreaDto[]
  objetos?: MapaObjetoDto[]
  escuroAtivo?: boolean
  imagemOffsetX?: number
  imagemOffsetY?: number
  imagemEscala?: number
  updatedAt: string
  posicoes: MapaPosicaoDto[]
}

export interface MesaAoVivoDto {
  id: string
  name: string
  role: Papel
  currentUserId?: string
  combateAtivo: boolean
  rodada: number
  turnoAtual: number
  membros: MembroAoVivoDto[]
  monstros: CombatenteDto[]
  iniciativa: CombatenteDto[]
  eventos: MesaEventoDto[]
  mapas?: MesaMapaResumoDto[]
  mapaAtivo?: MesaMapaDetalheDto | null
}
