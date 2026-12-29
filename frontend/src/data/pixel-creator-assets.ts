export type LayerCategory =
  | 'species'
  | 'hair'
  | 'face'
  | 'armor'
  | 'hat'
  | 'back'
  | 'weapon'
  | 'skin'
  | 'background'
export type RpgSystemFilter = 'all' | 'dnd' | 'coc'
export type AvatarStyleId = 'chibi' | 'kenney'
export type BodyShapeId = 'standard' | 'slender' | 'stout' | 'muscular' | 'tall' | 'small' | 'tiny'

export interface BodyShapeOption {
  id: BodyShapeId
  label: string
  scaleX: number
  scaleY: number
}

export interface SpeciesOption extends SpriteOption {
  defaultBodyShape: BodyShapeId
  tintMode?: 'skin' | 'hair' | 'none'
}

export interface SpriteOption {
  id: string
  label: string
  subtitle?: string
  src: string | null
  system?: RpgSystemFilter
  hairMask?: 'none' | 'top' | 'full'
  hideRightArm?: boolean
}

export interface ColorSwatch {
  id: string
  label: string
  hex: string
}

export interface CharacterBuild {
  style?: AvatarStyleId
  background: string
  species: string
  bodyShape: BodyShapeId
  skinColor: string
  expression: string
  hair: string
  hairColor: string
  faceAccessory: string
  facialHair: string
  armor: string
  hat: string
  back: string
  weapon: string
  kenneyFace?: string
  kenneyHair?: string
  kenneyShirt?: string
  kenneyPants?: string
  kenneyShoes?: string
}

export const DEFAULT_CHARACTER_BUILD: CharacterBuild = {
  style: 'chibi',
  background: 'bg_tavern',
  species: 'species_human',
  bodyShape: 'standard',
  skinColor: '#f3d2b3',
  expression: 'eyes_default',
  hair: 'hair_spiky',
  hairColor: '#5c3c24',
  faceAccessory: 'acc_none',
  facialHair: 'facial_none',
  armor: 'armor_none',
  hat: 'hat_none',
  back: 'back_none',
  weapon: 'weapon_none',
  kenneyFace: 'kenney_face_1',
  kenneyHair: 'kenney_hair_1',
  kenneyShirt: 'kenney_shirt_blue',
  kenneyPants: 'kenney_pants_navy',
  kenneyShoes: 'kenney_shoes_black',
}

export const EXPRESSION_OPTIONS: SpriteOption[] = [
  { id: 'eyes_default', label: 'Sério (Padrão)', src: null, system: 'all' },
  {
    id: 'eyes_smile',
    label: 'Sorridente',
    subtitle: 'Amigável',
    src: '/pixel-creator/eyes_smile.png',
    system: 'all',
  },
  {
    id: 'eyes_angry',
    label: 'Determinado',
    subtitle: 'Combate',
    src: '/pixel-creator/eyes_angry.png',
    system: 'all',
  },
  {
    id: 'eyes_scared',
    label: 'Assustado',
    subtitle: 'Sanidade · CoC 7e',
    src: '/pixel-creator/eyes_scared.png',
    system: 'all',
  },
  {
    id: 'eyes_arcane',
    label: 'Olhos Arcanos',
    subtitle: 'Magia · D&D',
    src: '/pixel-creator/eyes_arcane.png',
    system: 'dnd',
  },
]

export const BODY_SHAPE_OPTIONS: BodyShapeOption[] = [
  { id: 'standard', label: 'Padrão', scaleX: 1, scaleY: 1 },
  { id: 'slender', label: 'Esguio', scaleX: 0.92, scaleY: 1.06 },
  { id: 'stout', label: 'Robusto', scaleX: 1.12, scaleY: 0.96 },
  { id: 'muscular', label: 'Atlético / Largo', scaleX: 1.18, scaleY: 1.04 },
  { id: 'tall', label: 'Alto / Colossal', scaleX: 1.07, scaleY: 1.08 },
  { id: 'small', label: 'Pequeno', scaleX: 0.86, scaleY: 0.84 },
  { id: 'tiny', label: 'Miúdo / Fada', scaleX: 0.76, scaleY: 0.74 },
]

export const SPECIES_OPTIONS: SpeciesOption[] = [
  {
    id: 'species_human',
    label: 'Humano',
    subtitle: 'Versátil · D&D 2024',
    src: null,
    system: 'all',
    defaultBodyShape: 'standard',
    tintMode: 'none',
  },
  {
    id: 'species_elf',
    label: 'Elfo',
    subtitle: 'Orelhas Pontudas · D&D 2024',
    src: '/pixel-creator/species_elf.png',
    system: 'dnd',
    defaultBodyShape: 'standard',
    tintMode: 'skin',
  },
  {
    id: 'species_dwarf',
    label: 'Anão',
    subtitle: 'Barba Trançada · D&D 2024',
    src: '/pixel-creator/species_dwarf.png',
    system: 'dnd',
    defaultBodyShape: 'stout',
    tintMode: 'hair',
  },
  {
    id: 'species_halfling',
    label: 'Pequenino',
    subtitle: 'Estatura Pequena · D&D 2024',
    src: null,
    system: 'dnd',
    defaultBodyShape: 'small',
    tintMode: 'none',
  },
  {
    id: 'species_gnome',
    label: 'Gnomo',
    subtitle: 'Pequeno · Orelhas Pontudas',
    src: '/pixel-creator/species_elf.png',
    system: 'dnd',
    defaultBodyShape: 'small',
    tintMode: 'skin',
  },
  {
    id: 'species_orc',
    label: 'Orc',
    subtitle: 'Presas · Robusto · D&D 2024',
    src: '/pixel-creator/species_orc.png',
    system: 'dnd',
    defaultBodyShape: 'stout',
    tintMode: 'none',
  },
  {
    id: 'species_goliath',
    label: 'Golias',
    subtitle: 'Gigante · Alto · D&D 2024',
    src: null,
    system: 'dnd',
    defaultBodyShape: 'tall',
    tintMode: 'none',
  },
  {
    id: 'species_dragonborn',
    label: 'Draconato',
    subtitle: 'Chifres & Cauda · D&D 2024',
    src: '/pixel-creator/species_dragonborn.png',
    system: 'dnd',
    defaultBodyShape: 'tall',
    tintMode: 'skin',
  },
  {
    id: 'species_tiefling',
    label: 'Tiferino',
    subtitle: 'Chifres & Cauda · D&D 2024',
    src: '/pixel-creator/species_tiefling.png',
    system: 'dnd',
    defaultBodyShape: 'standard',
    tintMode: 'none',
  },
  {
    id: 'species_aasimar',
    label: 'Aasimar',
    subtitle: 'Auréola & Asas · D&D 2024',
    src: '/pixel-creator/species_aasimar.png',
    system: 'dnd',
    defaultBodyShape: 'standard',
    tintMode: 'none',
  },
]

export function filterOptionsBySystem(
  options: SpriteOption[],
  system: RpgSystemFilter,
): SpriteOption[] {
  if (system === 'all') return options
  return options.filter((o) => !o.system || o.system === 'all' || o.system === system)
}

export const BACKGROUND_OPTIONS: SpriteOption[] = [
  { id: 'bg_none', label: 'Transparente', src: null, system: 'all' },
  { id: 'bg_tavern', label: 'Taverna', src: '/pixel-creator/bg_tavern.png', system: 'dnd' },
  { id: 'bg_forest', label: 'Floresta', src: '/pixel-creator/bg_forest.png', system: 'dnd' },
  { id: 'bg_dungeon', label: 'Masmorra', src: '/pixel-creator/bg_dungeon.png', system: 'dnd' },
  { id: 'bg_castle', label: 'Castelo Noturno', src: '/pixel-creator/bg_castle.png', system: 'dnd' },
  {
    id: 'bg_library',
    label: 'Biblioteca Miskatonic',
    subtitle: 'Chamado de Cthulhu 7e',
    src: '/pixel-creator/bg_library.png',
    system: 'coc',
  },
  {
    id: 'bg_arkham',
    label: 'Beco de Arkham',
    subtitle: 'Névoa Noturna · CoC 7e',
    src: '/pixel-creator/bg_arkham.png',
    system: 'coc',
  },
  {
    id: 'bg_mansion',
    label: 'Mansão Vitoriana',
    subtitle: 'Hall Noturno · CoC 7e',
    src: '/pixel-creator/bg_mansion.png',
    system: 'coc',
  },
]

export const HAIR_OPTIONS: SpriteOption[] = [
  { id: 'hair_none', label: 'Careca', src: null, system: 'all' },
  { id: 'hair_spiky', label: 'Espetado', src: '/pixel-creator/hair_spiky.png', system: 'all' },
  { id: 'hair_long', label: 'Longo Ondulado', src: '/pixel-creator/hair_long.png', system: 'all' },
  { id: 'hair_bob', label: 'Chanel / Bob', src: '/pixel-creator/hair_bob.png', system: 'all' },
  { id: 'hair_curly', label: 'Cacheado / Afro', src: '/pixel-creator/hair_curly.png', system: 'all' },
  { id: 'hair_ponytail', label: 'Rabo de Cavalo', src: '/pixel-creator/hair_ponytail.png', system: 'all' },
  { id: 'hair_braids', label: 'Tranças', src: '/pixel-creator/hair_braids.png', system: 'all' },
  { id: 'hair_mohawk', label: 'Moicano', src: '/pixel-creator/hair_mohawk.png', system: 'all' },
  { id: 'hair_slick', label: 'Penteado 1920s', src: '/pixel-creator/hair_slick.png', system: 'all' },
  { id: 'hair_undercut', label: 'Undercut', src: '/pixel-creator/hair_undercut.png', system: 'all' },
  { id: 'hair_bangs', label: 'Longo com Franja', src: '/pixel-creator/hair_bangs.png', system: 'all' },
]

export const ARMOR_OPTIONS: SpriteOption[] = [
  { id: 'armor_none', label: 'Túnica Simples', src: null, system: 'all' },
  {
    id: 'armor_button_shirt',
    label: 'Camisa de Botão & Calça',
    subtitle: 'Casual / Civil',
    src: '/pixel-creator/armor_button_shirt.png',
    system: 'all',
  },
  {
    id: 'armor_farmer',
    label: 'Traje de Fazendeiro',
    subtitle: 'Macacão & Botas · Civil',
    src: '/pixel-creator/armor_farmer.png',
    system: 'all',
  },
  {
    id: 'armor_casual',
    label: 'Camisa Simples & Calça',
    subtitle: 'Casual / Civil',
    src: '/pixel-creator/armor_casual.png',
    system: 'all',
  },
  {
    id: 'armor_leather',
    label: 'Armadura de Couro',
    subtitle: 'CA 11 + Des · Leve',
    src: '/pixel-creator/armor_leather.png',
    system: 'dnd',
  },
  {
    id: 'armor_knight',
    label: 'Armadura de Placas',
    subtitle: 'CA 18 · Pesada',
    src: '/pixel-creator/armor_knight.png',
    system: 'dnd',
  },
  {
    id: 'armor_dragonscale',
    label: 'Brunea de Escamas',
    subtitle: 'CA 14 + Des (máx 2) · Raro',
    src: '/pixel-creator/armor_dragonscale.png',
    system: 'dnd',
  },
  {
    id: 'armor_mage',
    label: 'Veste Arcana',
    subtitle: 'Túnica do Conjurador',
    src: '/pixel-creator/armor_mage.png',
    system: 'dnd',
  },
  {
    id: 'armor_paladin',
    label: 'Armadura de Paladino',
    subtitle: 'Juramento da Devoção · D&D 2024',
    src: '/pixel-creator/armor_paladin.png',
    system: 'dnd',
  },
  {
    id: 'armor_barbarian',
    label: 'Traje de Bárbaro',
    subtitle: 'Fúria Selvagem · D&D 2024',
    src: '/pixel-creator/armor_barbarian.png',
    system: 'dnd',
  },
  {
    id: 'armor_bard',
    label: 'Traje de Bardo',
    subtitle: 'Colégio da Bravura · D&D 2024',
    src: '/pixel-creator/armor_bard.png',
    system: 'dnd',
  },
  {
    id: 'armor_druid',
    label: 'Manto de Druida',
    subtitle: 'Círculo da Terra · D&D 2024',
    src: '/pixel-creator/armor_druid.png',
    system: 'dnd',
  },
  {
    id: 'armor_monk',
    label: 'Quimono de Monge',
    subtitle: 'Mão Espalmada · D&D 2024',
    src: '/pixel-creator/armor_monk.png',
    system: 'dnd',
  },
  {
    id: 'armor_ranger',
    label: 'Túnica de Patrulheiro',
    subtitle: 'Explorador · D&D 2024',
    src: '/pixel-creator/armor_ranger.png',
    system: 'dnd',
  },
  {
    id: 'armor_warlock',
    label: 'Manto de Bruxo',
    subtitle: 'Pacto Sombrio · D&D 2024',
    src: '/pixel-creator/armor_warlock.png',
    system: 'dnd',
  },
  {
    id: 'armor_trenchcoat',
    label: 'Sobretudo de Detetive',
    subtitle: 'Investigador 1920s · CoC 7e',
    src: '/pixel-creator/armor_trenchcoat.png',
    system: 'coc',
  },
  {
    id: 'armor_suit',
    label: 'Terno Miskatonic',
    subtitle: 'Professor / Ocultista · CoC 7e',
    src: '/pixel-creator/armor_suit.png',
    system: 'coc',
  },
  {
    id: 'armor_flapper',
    label: 'Traje Investigadora 1920s',
    subtitle: 'Anos 1920 · CoC 7e',
    src: '/pixel-creator/armor_flapper.png',
    system: 'coc',
  },
  {
    id: 'armor_doctor',
    label: 'Jaleco de Médico',
    subtitle: 'Legista / Doutor · CoC 7e',
    src: '/pixel-creator/armor_doctor.png',
    system: 'coc',
  },
  {
    id: 'armor_police',
    label: 'Uniforme Policial 1920s',
    subtitle: 'Guarda de Arkham · CoC 7e',
    src: '/pixel-creator/armor_police.png',
    system: 'coc',
  },
]

export const HAT_OPTIONS: SpriteOption[] = [
  { id: 'hat_none', label: 'Sem Chapéu', src: null, system: 'all', hairMask: 'none' },
  {
    id: 'hat_wizard',
    label: 'Chapéu de Mago',
    subtitle: 'Arcano',
    src: '/pixel-creator/hat_wizard.png',
    system: 'dnd',
    hairMask: 'top',
  },
  {
    id: 'hat_helmet',
    label: 'Elmo de Cavaleiro',
    subtitle: 'Aço Forjado',
    src: '/pixel-creator/hat_helmet.png',
    system: 'dnd',
    hairMask: 'full',
  },
  {
    id: 'hat_hood',
    label: 'Capuz de Patrulheiro',
    subtitle: 'Furtividade',
    src: '/pixel-creator/hat_hood.png',
    system: 'dnd',
    hairMask: 'full',
  },
  {
    id: 'hat_crown',
    label: 'Coroa Real',
    subtitle: 'Nobreza · Relíquia',
    src: '/pixel-creator/hat_crown.png',
    system: 'dnd',
    hairMask: 'none',
  },
  {
    id: 'hat_fedora',
    label: 'Chapéu Fedora',
    subtitle: 'Detetive 1920s · CoC 7e',
    src: '/pixel-creator/hat_fedora.png',
    system: 'coc',
    hairMask: 'top',
  },
  {
    id: 'hat_witch',
    label: 'Chapéu de Bruxa',
    subtitle: 'Ocultismo · D&D',
    src: '/pixel-creator/hat_witch.png',
    system: 'dnd',
    hairMask: 'top',
  },
  {
    id: 'hat_beret',
    label: 'Boina 1920s',
    subtitle: 'Jornalista / Detetive · CoC 7e',
    src: '/pixel-creator/hat_beret.png',
    system: 'coc',
    hairMask: 'top',
  },
]

export const WEAPON_OPTIONS: SpriteOption[] = [
  { id: 'weapon_none', label: 'Desarmado', src: null, system: 'all' },
  {
    id: 'weapon_sword',
    label: 'Espada Longa & Escudo',
    subtitle: '1d8 Cortante · +2 CA',
    src: '/pixel-creator/weapon_sword.png',
    system: 'dnd',
  },
  {
    id: 'weapon_greataxe',
    label: 'Machado Grande',
    subtitle: '1d12 Cortante · Pesada',
    src: '/pixel-creator/weapon_greataxe.png',
    system: 'dnd',
    hideRightArm: true,
  },
  {
    id: 'weapon_longbow',
    label: 'Arco Longo',
    subtitle: '1d8 Perfurante · Distância',
    src: '/pixel-creator/weapon_longbow.png',
    system: 'dnd',
    hideRightArm: true,
  },
  {
    id: 'weapon_staff',
    label: 'Cajado Arcano',
    subtitle: 'Foco Arcano · 1d6',
    src: '/pixel-creator/weapon_staff.png',
    system: 'dnd',
  },
  {
    id: 'weapon_warhammer',
    label: 'Martelo de Guerra',
    subtitle: '1d8 Contundente · D&D 2024',
    src: '/pixel-creator/weapon_warhammer.png',
    system: 'dnd',
    hideRightArm: true,
  },
  {
    id: 'weapon_lute',
    label: 'Alaúde de Bardo',
    subtitle: 'Instrumento · Foco Arcano',
    src: '/pixel-creator/weapon_lute.png',
    system: 'dnd',
  },
  {
    id: 'weapon_daggers',
    label: 'Adagas Duplas',
    subtitle: '1d4 Perfurante · Acuidade',
    src: '/pixel-creator/weapon_daggers.png',
    system: 'dnd',
  },
  {
    id: 'weapon_pistol',
    label: 'Pistola (PHB 2024)',
    subtitle: '1d10 Perfurante · Fogo',
    src: '/pixel-creator/weapon_pistol.png',
    system: 'dnd',
    hideRightArm: true,
  },
  {
    id: 'weapon_crossbow',
    label: 'Besta Pesada',
    subtitle: '1d10 Perfurante · Recarga',
    src: '/pixel-creator/weapon_crossbow.png',
    system: 'dnd',
  },
  {
    id: 'weapon_musket',
    label: 'Mosquete',
    subtitle: "1d12 Perfurante · Zaman's",
    src: '/pixel-creator/weapon_musket.png',
    system: 'dnd',
  },
  {
    id: 'weapon_halberd',
    label: 'Alabarda',
    subtitle: '1d10 Cortante · Alcance',
    src: '/pixel-creator/weapon_halberd.png',
    system: 'dnd',
  },
  {
    id: 'weapon_0x72_katana',
    label: 'Katana (CC0)',
    subtitle: '1d8 Cortante · Acuidade',
    src: '/pixel-creator/weapon_0x72_katana.png',
    system: 'dnd',
  },
  {
    id: 'weapon_0x72_spear',
    label: 'Lança Longa (CC0)',
    subtitle: '1d6 Perfurante · Alcance',
    src: '/pixel-creator/weapon_0x72_spear.png',
    system: 'dnd',
  },
  {
    id: 'weapon_0x72_mace',
    label: 'Maça Cravejada (CC0)',
    subtitle: '1d6 Contundente · Clérigo',
    src: '/pixel-creator/weapon_0x72_mace.png',
    system: 'dnd',
  },
  {
    id: 'weapon_0x72_double_axe',
    label: 'Machado Duplo (CC0)',
    subtitle: '1d12 Cortante · Pesada',
    src: '/pixel-creator/weapon_0x72_double_axe.png',
    system: 'dnd',
  },
  {
    id: 'weapon_0x72_golden_sword',
    label: 'Espada Solar (CC0)',
    subtitle: '1d8 Cortante · Relíquia',
    src: '/pixel-creator/weapon_0x72_golden_sword.png',
    system: 'dnd',
  },
  {
    id: 'weapon_0x72_staff_green',
    label: 'Cajado Esmeralda (CC0)',
    subtitle: 'Foco Druídico · 1d6',
    src: '/pixel-creator/weapon_0x72_staff_green.png',
    system: 'dnd',
  },
  {
    id: 'weapon_revolver',
    label: 'Revólver .38',
    subtitle: '1d10 Balístico · CoC 7e',
    src: '/pixel-creator/weapon_revolver.png',
    system: 'coc',
    hideRightArm: true,
  },
  {
    id: 'weapon_tome',
    label: 'Tomo & Lanterna',
    subtitle: 'Mitos de Cthulhu · CoC 7e',
    src: '/pixel-creator/weapon_tome.png',
    system: 'coc',
  },
  {
    id: 'weapon_shotgun',
    label: 'Espingarda Cal. 12',
    subtitle: '4d6 Balístico · CoC 7e',
    src: '/pixel-creator/weapon_shotgun.png',
    system: 'coc',
    hideRightArm: true,
  },
  {
    id: 'weapon_camera',
    label: 'Câmera Vintage',
    subtitle: 'Investigação · CoC 7e',
    src: '/pixel-creator/weapon_camera.png',
    system: 'coc',
  },
  {
    id: 'weapon_magnifying_glass',
    label: 'Lupa de Investigador',
    subtitle: 'Perícia · CoC 7e',
    src: '/pixel-creator/weapon_magnifying_glass.png',
    system: 'coc',
  },
]

export const FACE_ACCESSORY_OPTIONS: SpriteOption[] = [
  { id: 'acc_none', label: 'Sem Acessório', src: null, system: 'all' },
  {
    id: 'acc_glasses',
    label: 'Óculos Redondos',
    subtitle: 'Erudito / Sábio',
    src: '/pixel-creator/acc_glasses.png',
    system: 'all',
  },
  {
    id: 'acc_eyepatch',
    label: 'Tapa-olho',
    subtitle: 'Veterano / Pirata',
    src: '/pixel-creator/acc_eyepatch.png',
    system: 'all',
  },
  {
    id: 'acc_scar',
    label: 'Cicatriz de Batalha',
    subtitle: 'Marcas de Combate',
    src: '/pixel-creator/acc_scar.png',
    system: 'all',
  },
  {
    id: 'acc_monocle',
    label: 'Monóculo 1920s',
    subtitle: 'Investigador · CoC 7e',
    src: '/pixel-creator/acc_monocle.png',
    system: 'coc',
  },
  {
    id: 'acc_mask',
    label: 'Máscara de Ladino',
    subtitle: 'Furtividade / Disfarce',
    src: '/pixel-creator/acc_mask.png',
    system: 'all',
  },
]

export const FACIAL_HAIR_OPTIONS: SpriteOption[] = [
  { id: 'facial_none', label: 'Rosto Limpo', src: null, system: 'all' },
  {
    id: 'facial_mustache',
    label: 'Bigode Clássico',
    subtitle: 'Estilo 1920s / Nobre',
    src: '/pixel-creator/facial_mustache.png',
    system: 'all',
  },
  {
    id: 'facial_beard_short',
    label: 'Barba Curta',
    subtitle: 'Clássica / Cheia',
    src: '/pixel-creator/facial_beard_short.png',
    system: 'all',
  },
  {
    id: 'facial_beard_long',
    label: 'Barba de Mago',
    subtitle: 'Longa · Arcana',
    src: '/pixel-creator/facial_beard_long.png',
    system: 'all',
  },
  {
    id: 'facial_muttonchops',
    label: 'Costeletas 1920s',
    subtitle: 'Vitoriano / CoC 7e',
    src: '/pixel-creator/facial_muttonchops.png',
    system: 'all',
  },
]

export const BACK_OPTIONS: SpriteOption[] = [
  { id: 'back_none', label: 'Sem Capa', src: null, system: 'all' },
  {
    id: 'back_cape_red',
    label: 'Capa Vermelha',
    subtitle: 'Manto de Herói · D&D',
    src: '/pixel-creator/back_cape_red.png',
    system: 'dnd',
  },
  {
    id: 'back_backpack',
    label: 'Mochila de Aventureiro',
    subtitle: 'Equipamento de Viagem · D&D',
    src: '/pixel-creator/back_backpack.png',
    system: 'dnd',
  },
  {
    id: 'back_elven_cloak',
    label: 'Manto Élfico',
    subtitle: 'Patrulheiro · D&D',
    src: '/pixel-creator/back_elven_cloak.png',
    system: 'dnd',
  },
  {
    id: 'back_quiver',
    label: 'Aljava de Flechas',
    subtitle: 'Arqueiro · D&D',
    src: '/pixel-creator/back_quiver.png',
    system: 'dnd',
  },
]

export interface MonsterPixelPreset {
  id: string
  label: string
  build?: Partial<CharacterBuild>
  imageSrc?: string
}

export const MONSTER_PIXEL_PRESETS: MonsterPixelPreset[] = [
  {
    id: 'skeleton_warrior',
    label: 'Esqueleto Guerreiro',
    imageSrc: '/pixel-creator/token_skeleton.png',
  },
  {
    id: 'eldritch_deep_one',
    label: 'Horror Abissal · CoC 7e',
    imageSrc: '/pixel-creator/token_eldritch.png',
  },
  {
    id: 'orc_raider',
    label: 'Orc Saqueador',
    build: {
      background: 'bg_dungeon',
      species: 'species_orc',
      bodyShape: 'stout',
      skinColor: '#8db87c',
      expression: 'eyes_angry',
      hair: 'hair_mohawk',
      hairColor: '#2f323d',
      faceAccessory: 'acc_scar',
      armor: 'armor_barbarian',
      weapon: 'weapon_greataxe',
    },
  },
  {
    id: 'cultist',
    label: 'Cultista Encapuzado',
    build: {
      background: 'bg_arkham',
      species: 'species_human',
      skinColor: '#dde4f0',
      expression: 'eyes_arcane',
      hair: 'hair_none',
      hat: 'hat_hood',
      armor: 'armor_mage',
      weapon: 'weapon_tome',
    },
  },
  {
    id: 'rogue_bandit',
    label: 'Bandido Mascarado',
    build: {
      background: 'bg_forest',
      species: 'species_human',
      skinColor: '#e8b88a',
      expression: 'eyes_angry',
      hair: 'hair_spiky',
      hairColor: '#2f323d',
      faceAccessory: 'acc_mask',
      armor: 'armor_leather',
      back: 'back_quiver',
      weapon: 'weapon_daggers',
    },
  },
  {
    id: 'dark_knight',
    label: 'Cavaleiro Sombrio',
    build: {
      background: 'bg_castle',
      species: 'species_tiefling',
      bodyShape: 'tall',
      skinColor: '#c88c5c',
      expression: 'eyes_angry',
      hat: 'hat_helmet',
      armor: 'armor_knight',
      back: 'back_cape_red',
      weapon: 'weapon_sword',
    },
  },
  {
    id: 'warlock_pact',
    label: 'Bruxo do Pacto',
    build: {
      background: 'bg_dungeon',
      species: 'species_human',
      skinColor: '#dde4f0',
      expression: 'eyes_arcane',
      hair: 'hair_slick',
      hairColor: '#2f323d',
      armor: 'armor_warlock',
      weapon: 'weapon_staff',
    },
  },
  {
    id: 'elf_ranger',
    label: 'Patrulheira Élfica',
    build: {
      background: 'bg_forest',
      species: 'species_elf',
      bodyShape: 'slender',
      skinColor: '#f7dcc4',
      expression: 'eyes_default',
      hair: 'hair_ponytail',
      hairColor: '#f2c96d',
      armor: 'armor_ranger',
      back: 'back_quiver',
      weapon: 'weapon_longbow',
    },
  },
  {
    id: 'arkham_police',
    label: 'Policial de Arkham',
    build: {
      background: 'bg_arkham',
      species: 'species_human',
      skinColor: '#f7dcc4',
      expression: 'eyes_default',
      hair: 'hair_slick',
      hairColor: '#6e452a',
      facialHair: 'facial_mustache',
      armor: 'armor_police',
      weapon: 'weapon_pistol',
    },
  },
  {
    id: 'miskatonic_doctor',
    label: 'Médico Legista 1920s',
    build: {
      background: 'bg_mansion',
      species: 'species_human',
      skinColor: '#e8b88a',
      expression: 'eyes_scared',
      hair: 'hair_bob',
      hairColor: '#2f323d',
      faceAccessory: 'acc_glasses',
      armor: 'armor_doctor',
      weapon: 'weapon_camera',
    },
  },
  {
    id: 'investigator_1920',
    label: 'Investigador 1920s',
    build: {
      background: 'bg_library',
      species: 'species_human',
      skinColor: '#f7dcc4',
      expression: 'eyes_default',
      hat: 'hat_fedora',
      armor: 'armor_trenchcoat',
      weapon: 'weapon_revolver',
    },
  },
  {
    id: 'tavern_guard',
    label: 'Guarda da Cidade',
    build: {
      background: 'bg_tavern',
      species: 'species_human',
      bodyShape: 'stout',
      skinColor: '#e8b88a',
      expression: 'eyes_default',
      hat: 'hat_helmet',
      armor: 'armor_knight',
      weapon: 'weapon_sword',
    },
  },
  { id: 'cc0_goblin', label: 'Goblin (CC0)', imageSrc: '/pixel-creator/token_0x72_goblin.png' },
  { id: 'cc0_demon', label: 'Demônio Maior (CC0)', imageSrc: '/pixel-creator/token_0x72_demon.png' },
  { id: 'cc0_ogre', label: 'Ogro (CC0)', imageSrc: '/pixel-creator/token_0x72_ogre.png' },
  { id: 'cc0_zombie', label: 'Zumbi Gigante (CC0)', imageSrc: '/pixel-creator/token_0x72_zombie.png' },
  { id: 'cc0_necromancer', label: 'Necromante (CC0)', imageSrc: '/pixel-creator/token_0x72_necromancer.png' },
  { id: 'cc0_imp', label: 'Diabrete / Familiar (CC0)', imageSrc: '/pixel-creator/token_0x72_imp.png' },
  { id: 'cc0_mimic', label: 'Mímico (CC0)', imageSrc: '/pixel-creator/token_0x72_mimic.png' },
  { id: 'cc0_slime', label: 'Slime do Pântano (CC0)', imageSrc: '/pixel-creator/token_0x72_slime.png' },
  { id: 'cc0_orc_shaman', label: 'Xamã Orc (CC0)', imageSrc: '/pixel-creator/token_0x72_orc_shaman.png' },
  { id: 'cc0_angel', label: 'Celestial / Anjo (CC0)', imageSrc: '/pixel-creator/token_0x72_angel.png' },
  { id: 'cc0_lizard', label: 'Povo-Lagarto (CC0)', imageSrc: '/pixel-creator/token_0x72_lizard.png' },
  { id: 'cc0_ice_zombie', label: 'Zumbi Gélido (CC0)', imageSrc: '/pixel-creator/token_0x72_ice_zombie.png' },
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

export const KENNEY_FACE_OPTIONS: SpriteOption[] = [
  { id: 'kenney_face_1', label: 'Alegre', src: '/pixel-creator/kenney/kenney_face_1.png', system: 'all' },
  { id: 'kenney_face_2', label: 'Sorridente', src: '/pixel-creator/kenney/kenney_face_2.png', system: 'all' },
  { id: 'kenney_face_3', label: 'Sério', src: '/pixel-creator/kenney/kenney_face_3.png', system: 'all' },
  { id: 'kenney_face_4', label: 'Curioso', src: '/pixel-creator/kenney/kenney_face_4.png', system: 'all' },
]

export const KENNEY_HAIR_OPTIONS: SpriteOption[] = [
  { id: 'kenney_hair_none', label: 'Careca', src: null, system: 'all' },
  { id: 'kenney_hair_1', label: 'Topete Clássico', src: '/pixel-creator/kenney/kenney_hair_1.png', system: 'all' },
  { id: 'kenney_hair_2', label: 'Curto Bagunçado', src: '/pixel-creator/kenney/kenney_hair_2.png', system: 'all' },
  { id: 'kenney_hair_3', label: 'Espetado', src: '/pixel-creator/kenney/kenney_hair_3.png', system: 'all' },
  { id: 'kenney_hair_4', label: 'Social Lateral', src: '/pixel-creator/kenney/kenney_hair_4.png', system: 'all' },
  { id: 'kenney_hair_5', label: 'Rabo Lateral', src: '/pixel-creator/kenney/kenney_hair_5.png', system: 'all' },
  { id: 'kenney_hair_6', label: 'Longo Solto', src: '/pixel-creator/kenney/kenney_hair_6.png', system: 'all' },
]

export const KENNEY_SHIRT_OPTIONS: SpriteOption[] = [
  { id: 'kenney_shirt_blue', label: 'Camisa Azul', src: '/pixel-creator/kenney/kenney_shirt_blue.png', system: 'all' },
  { id: 'kenney_shirt_red', label: 'Moletom Vermelho', src: '/pixel-creator/kenney/kenney_shirt_red.png', system: 'all' },
  { id: 'kenney_shirt_green', label: 'Camiseta Verde', src: '/pixel-creator/kenney/kenney_shirt_green.png', system: 'all' },
  { id: 'kenney_shirt_navy', label: 'Casaco Marinho', src: '/pixel-creator/kenney/kenney_shirt_navy.png', system: 'all' },
  { id: 'kenney_shirt_yellow', label: 'Regata Amarela', src: '/pixel-creator/kenney/kenney_shirt_yellow.png', system: 'all' },
]

export const KENNEY_PANTS_OPTIONS: SpriteOption[] = [
  { id: 'kenney_pants_navy', label: 'Calça Marinho', src: '/pixel-creator/kenney/kenney_pants_navy.png', system: 'all' },
  { id: 'kenney_pants_blue', label: 'Jeans Azul', src: '/pixel-creator/kenney/kenney_pants_blue.png', system: 'all' },
  { id: 'kenney_pants_brown', label: 'Calça Marrom', src: '/pixel-creator/kenney/kenney_pants_brown.png', system: 'all' },
  { id: 'kenney_pants_tan', label: 'Bermuda Bege', src: '/pixel-creator/kenney/kenney_pants_tan.png', system: 'all' },
]

export const KENNEY_SHOES_OPTIONS: SpriteOption[] = [
  { id: 'kenney_shoes_black', label: 'Sapato Preto', src: '/pixel-creator/kenney/kenney_shoes_black.png', system: 'all' },
  { id: 'kenney_shoes_brown', label: 'Bota Marrom', src: '/pixel-creator/kenney/kenney_shoes_brown.png', system: 'all' },
  { id: 'kenney_shoes_red', label: 'Tênis Vermelho', src: '/pixel-creator/kenney/kenney_shoes_red.png', system: 'all' },
]
