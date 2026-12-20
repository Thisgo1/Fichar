export type LayerCategory = 'background' | 'skin' | 'hair' | 'armor' | 'hat' | 'weapon'

export interface SpriteOption {
  id: string
  label: string
  subtitle?: string
  src: string | null
}

export interface ColorSwatch {
  id: string
  label: string
  hex: string
}

export interface CharacterBuild {
  background: string
  skinColor: string
  hair: string
  hairColor: string
  armor: string
  hat: string
  weapon: string
}

export const DEFAULT_CHARACTER_BUILD: CharacterBuild = {
  background: 'bg_tavern',
  skinColor: '#f3d2b3',
  hair: 'hair_spiky',
  hairColor: '#5c3c24',
  armor: 'armor_none',
  hat: 'hat_none',
  weapon: 'weapon_none',
}

export const BACKGROUND_OPTIONS: SpriteOption[] = [
  { id: 'bg_none', label: 'Transparente', src: null },
  { id: 'bg_tavern', label: 'Taverna', src: '/pixel-creator/bg_tavern.png' },
  { id: 'bg_forest', label: 'Floresta', src: '/pixel-creator/bg_forest.png' },
  { id: 'bg_dungeon', label: 'Masmorra', src: '/pixel-creator/bg_dungeon.png' },
  { id: 'bg_castle', label: 'Castelo Noturno', src: '/pixel-creator/bg_castle.png' },
  {
    id: 'bg_library',
    label: 'Biblioteca Miskatonic',
    subtitle: 'Chamado de Cthulhu 7e',
    src: '/pixel-creator/bg_library.png',
  },
]

export const HAIR_OPTIONS: SpriteOption[] = [
  { id: 'hair_none', label: 'Careca', src: null },
  { id: 'hair_spiky', label: 'Espetado', src: '/pixel-creator/hair_spiky.png' },
  { id: 'hair_long', label: 'Longo Ondulado', src: '/pixel-creator/hair_long.png' },
]

export const ARMOR_OPTIONS: SpriteOption[] = [
  { id: 'armor_none', label: 'Túnica Simples', src: null },
  {
    id: 'armor_leather',
    label: 'Armadura de Couro',
    subtitle: 'CA 11 + Des · Leve',
    src: '/pixel-creator/armor_leather.png',
  },
  {
    id: 'armor_knight',
    label: 'Armadura de Placas',
    subtitle: 'CA 18 · Pesada',
    src: '/pixel-creator/armor_knight.png',
  },
  {
    id: 'armor_dragonscale',
    label: 'Brunea de Escamas',
    subtitle: 'CA 14 + Des (máx 2) · Raro',
    src: '/pixel-creator/armor_dragonscale.png',
  },
  {
    id: 'armor_mage',
    label: 'Veste Arcana',
    subtitle: 'Túnica do Conjurador',
    src: '/pixel-creator/armor_mage.png',
  },
  {
    id: 'armor_trenchcoat',
    label: 'Sobretudo de Detetive',
    subtitle: 'Investigador 1920s · CoC 7e',
    src: '/pixel-creator/armor_trenchcoat.png',
  },
  {
    id: 'armor_suit',
    label: 'Terno Miskatonic',
    subtitle: 'Professor / Ocultista · CoC 7e',
    src: '/pixel-creator/armor_suit.png',
  },
]

export const HAT_OPTIONS: SpriteOption[] = [
  { id: 'hat_none', label: 'Sem Chapéu', src: null },
  {
    id: 'hat_wizard',
    label: 'Chapéu de Mago',
    subtitle: 'Arcano',
    src: '/pixel-creator/hat_wizard.png',
  },
  {
    id: 'hat_helmet',
    label: 'Elmo de Cavaleiro',
    subtitle: 'Aço Forjado',
    src: '/pixel-creator/hat_helmet.png',
  },
  {
    id: 'hat_hood',
    label: 'Capuz de Patrulheiro',
    subtitle: 'Furtividade',
    src: '/pixel-creator/hat_hood.png',
  },
  {
    id: 'hat_crown',
    label: 'Coroa Real',
    subtitle: 'Nobreza · Relíquia',
    src: '/pixel-creator/hat_crown.png',
  },
  {
    id: 'hat_fedora',
    label: 'Chapéu Fedora',
    subtitle: 'Detetive 1920s · CoC 7e',
    src: '/pixel-creator/hat_fedora.png',
  },
]

export const WEAPON_OPTIONS: SpriteOption[] = [
  { id: 'weapon_none', label: 'Desarmado', src: null },
  {
    id: 'weapon_sword',
    label: 'Espada Longa & Escudo',
    subtitle: '1d8 Cortante · +2 CA',
    src: '/pixel-creator/weapon_sword.png',
  },
  {
    id: 'weapon_greataxe',
    label: 'Machado Grande',
    subtitle: '1d12 Cortante · Pesada',
    src: '/pixel-creator/weapon_greataxe.png',
  },
  {
    id: 'weapon_longbow',
    label: 'Arco Longo',
    subtitle: '1d8 Perfurante · Distância',
    src: '/pixel-creator/weapon_longbow.png',
  },
  {
    id: 'weapon_staff',
    label: 'Cajado Arcano',
    subtitle: 'Foco Arcano · 1d6',
    src: '/pixel-creator/weapon_staff.png',
  },
  {
    id: 'weapon_daggers',
    label: 'Adagas Duplas',
    subtitle: '1d4 Perfurante · Acuidade',
    src: '/pixel-creator/weapon_daggers.png',
  },
  {
    id: 'weapon_pistol',
    label: 'Pistola (PHB 2024)',
    subtitle: '1d10 Perfurante · Fogo',
    src: '/pixel-creator/weapon_pistol.png',
  },
  {
    id: 'weapon_revolver',
    label: 'Revólver .38',
    subtitle: '1d10 Balístico · CoC 7e',
    src: '/pixel-creator/weapon_revolver.png',
  },
  {
    id: 'weapon_tome',
    label: 'Tomo & Lanterna',
    subtitle: 'Mitos de Cthulhu · CoC 7e',
    src: '/pixel-creator/weapon_tome.png',
  },
]

export const SKIN_SWATCHES: ColorSwatch[] = [
  { id: 'fair', label: 'Claro', hex: '#f7dcc4' },
  { id: 'warm', label: 'Dourado', hex: '#e8b88a' },
  { id: 'tan', label: 'Bronzeado', hex: '#c88c5c' },
  { id: 'deep', label: 'Ébano', hex: '#7a4b32' },
  { id: 'elf', label: 'Pálido Lunar', hex: '#dde4f0' },
  { id: 'orc', label: 'Orc Esmeralda', hex: '#8db87c' },
]

export const HAIR_SWATCHES: ColorSwatch[] = [
  { id: 'brown', label: 'Castanho', hex: '#6e452a' },
  { id: 'black', label: 'Preto', hex: '#2f323d' },
  { id: 'blonde', label: 'Loiro', hex: '#f2c96d' },
  { id: 'ginger', label: 'Ruivo', hex: '#c9532b' },
  { id: 'silver', label: 'Prateado', hex: '#dce3ee' },
  { id: 'arcane', label: 'Roxo Arcano', hex: '#8a5cf6' },
  { id: 'azure', label: 'Azul Celeste', hex: '#4ea8de' },
  { id: 'rose', label: 'Rosa Sakura', hex: '#f48fb1' },
]
