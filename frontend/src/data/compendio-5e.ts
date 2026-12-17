export interface MonstroPreset {
  nome: string
  hpMax: number
  ca: number
  dex: number
  nd: string
}

export interface ItemPreset {
  nome: string
  tipo: 'Arma' | 'Armadura' | 'Poção' | 'Item'
  quantidade: number
}

export interface MagiaPreset {
  nome: string
  nivel: number
  escola: string
}

export interface RecursoPreset {
  nome: string
  max: number
  descanso: 'CURTO' | 'LONGO'
}

export interface AtaquePreset {
  nome: string
  bonus: number
  formula: string
}

export const MONSTROS_PRESETS: MonstroPreset[] = [
  { nome: 'Kobold', hpMax: 5, ca: 12, dex: 15, nd: '1/8' },
  { nome: 'Bandido', hpMax: 11, ca: 12, dex: 12, nd: '1/8' },
  { nome: 'Goblin', hpMax: 7, ca: 15, dex: 14, nd: '1/4' },
  { nome: 'Esqueleto', hpMax: 13, ca: 13, dex: 14, nd: '1/4' },
  { nome: 'Lobo', hpMax: 11, ca: 13, dex: 15, nd: '1/4' },
  { nome: 'Zumbi', hpMax: 22, ca: 8, dex: 6, nd: '1/4' },
  { nome: 'Orc', hpMax: 15, ca: 13, dex: 12, nd: '1/2' },
  { nome: 'Hobgoblin', hpMax: 11, ca: 18, dex: 12, nd: '1/2' },
  { nome: 'Ogro', hpMax: 59, ca: 11, dex: 8, nd: '2' },
  { nome: 'Urso-Coruja', hpMax: 59, ca: 13, dex: 12, nd: '3' },
  { nome: 'Troll', hpMax: 84, ca: 15, dex: 13, nd: '5' },
  { nome: 'Dragão Vermelho Jovem', hpMax: 178, ca: 18, dex: 10, nd: '10' },
]

export const ITENS_PRESETS: ItemPreset[] = [
  { nome: 'Poção de Cura', tipo: 'Poção', quantidade: 1 },
  { nome: 'Poção de Cura Maior', tipo: 'Poção', quantidade: 1 },
  { nome: 'Espada Longa', tipo: 'Arma', quantidade: 1 },
  { nome: 'Arco Longo', tipo: 'Arma', quantidade: 1 },
  { nome: 'Adaga', tipo: 'Arma', quantidade: 2 },
  { nome: 'Escudo', tipo: 'Armadura', quantidade: 1 },
  { nome: 'Cota de Malha', tipo: 'Armadura', quantidade: 1 },
  { nome: 'Corda de Cânhamo (15m)', tipo: 'Item', quantidade: 1 },
  { nome: 'Tocha', tipo: 'Item', quantidade: 5 },
  { nome: 'Rações de Viagem', tipo: 'Item', quantidade: 5 },
]

export const MAGIAS_PRESETS: MagiaPreset[] = [
  { nome: 'Raio de Fogo', nivel: 0, escola: 'Evocação' },
  { nome: 'Mão Mágica', nivel: 0, escola: 'Conjuração' },
  { nome: 'Chama Sagrada', nivel: 0, escola: 'Evocação' },
  { nome: 'Mísseis Mágicos', nivel: 1, escola: 'Evocação' },
  { nome: 'Escudo Arcano', nivel: 1, escola: 'Abjuração' },
  { nome: 'Palavra Curativa', nivel: 1, escola: 'Evocação' },
  { nome: 'Passo Nebuloso', nivel: 2, escola: 'Conjuração' },
  { nome: 'Despedaçar', nivel: 2, escola: 'Evocação' },
  { nome: 'Bola de Fogo', nivel: 3, escola: 'Evocação' },
  { nome: 'Contramágica', nivel: 3, escola: 'Abjuração' },
  { nome: 'Revivificar', nivel: 3, escola: 'Necromancia' },
]

export const RECURSOS_PRESETS: RecursoPreset[] = [
  { nome: 'Espaços 1º Nível', max: 4, descanso: 'LONGO' },
  { nome: 'Espaços 2º Nível', max: 3, descanso: 'LONGO' },
  { nome: 'Espaços 3º Nível', max: 2, descanso: 'LONGO' },
  { nome: 'Action Surge', max: 1, descanso: 'CURTO' },
  { nome: 'Fúria', max: 2, descanso: 'LONGO' },
  { nome: 'Pontos de Ki', max: 3, descanso: 'CURTO' },
  { nome: 'Inspiração Bárdica', max: 3, descanso: 'CURTO' },
]

export const ATAQUES_PRESETS: AtaquePreset[] = [
  { nome: 'Espada Longa', bonus: 5, formula: '1d8+3' },
  { nome: 'Machado Grande', bonus: 6, formula: '1d12+4' },
  { nome: 'Arco Longo', bonus: 5, formula: '1d8+3' },
  { nome: 'Adaga', bonus: 4, formula: '1d4+2' },
  { nome: 'Raio de Fogo', bonus: 5, formula: '1d10' },
  { nome: 'Clava Grande', bonus: 6, formula: '2d8+4' },
]

export const CONDICOES_5E = [
  'Concentrando',
  'Envenenado',
  'Caído',
  'Atordoado',
  'Amedrontado',
  'Cego',
  'Agarrado',
  'Invisível',
  'Paralisado',
  'Inconsciente',
]
