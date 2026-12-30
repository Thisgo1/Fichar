import { CLASSES_DETALHES } from './classes-5e-detalhes'

export interface ClassEquipmentKit {
  id: 'A' | 'B' | 'C'
  label: string
  subtitle: string
  items: string[]
}

export type AbilityKey =
  | 'strength'
  | 'dexterity'
  | 'constitution'
  | 'intelligence'
  | 'wisdom'
  | 'charisma'

export const IDIOMAS_PADRAO_5E = [
  'Comum',
  'Anão',
  'Élfico',
  'Gigante',
  'Gnômico',
  'Goblin',
  'Halfling',
  'Orc',
  'Língua de Sinais Comum',
] as const

export const IDIOMAS_RAROS_5E = [
  'Abissal',
  'Celestial',
  'Dracônico',
  'Dialeto Subterrâneo',
  'Druídico',
  'Gíria de Ladrão',
  'Infernal',
  'Primordial',
  'Silvestre',
  'Subcomum',
] as const

function parseHitDie(dadoVida?: string): number {
  const m = dadoVida?.match(/d(\d+)/i)
  return m ? Number(m[1]) : 8
}

export function calcDndHitPointsMax(params: {
  className?: string
  level?: number
  conScore?: number
  species?: string
  originFeat?: string
}): { total: number; formula: string } {
  const level = Math.max(1, params.level ?? 1)
  const conScore = params.conScore ?? 10
  const conMod = Math.floor((conScore - 10) / 2)
  const hitDie = parseHitDie(params.className ? CLASSES_DETALHES[params.className]?.dadoVida : undefined)
  const avgPerLevel = hitDie / 2 + 1

  const level1Hp = Math.max(1, hitDie + conMod)
  const higherLevelsHp = level > 1 ? (level - 1) * Math.max(1, avgPerLevel + conMod) : 0
  const toughBonus = params.originFeat === 'Vigoroso' ? 2 * level : 0
  const dwarfBonus = params.species === 'Anão' ? level : 0
  const total = Math.max(1, level1Hp + higherLevelsHp + toughBonus + dwarfBonus)

  const parts = [`1d${hitDie} (${hitDie})`, `CON (${conMod >= 0 ? `+${conMod}` : conMod})`]
  if (level > 1) parts.push(`Nv 2–${level} (+${higherLevelsHp})`)
  if (toughBonus > 0) parts.push(`Vigoroso (+${toughBonus})`)
  if (dwarfBonus > 0) parts.push(`Anão (+${dwarfBonus})`)

  return { total, formula: parts.join(' · ') }
}

export function calcDndArmorClass(params: {
  className?: string
  subclass?: string
  dexScore?: number
  conScore?: number
  wisScore?: number
  equipment?: string
}): { total: number; formula: string } {
  const dexMod = Math.floor(((params.dexScore ?? 10) - 10) / 2)
  const conMod = Math.floor(((params.conScore ?? 10) - 10) / 2)
  const wisMod = Math.floor(((params.wisScore ?? 10) - 10) / 2)
  const eqItems = (params.equipment ?? '')
    .split(/[,\n]+/)
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)

  const hasShield = eqItems.some((item) => item === 'escudo' || item.startsWith('escudo '))
  const hasAny = (names: string[]) => eqItems.some((item) => names.some((n) => item.includes(n)))

  let baseAc = 10 + dexMod
  let formula = `Sem armadura (10 + DES ${dexMod >= 0 ? `+${dexMod}` : dexMod})`

  if (hasAny(['armadura de placas', 'placas'])) {
    baseAc = 18
    formula = 'Armadura de Placas (18)'
  } else if (hasAny(['cota de talas', 'talas'])) {
    baseAc = 17
    formula = 'Cota de Talas (17)'
  } else if (hasAny(['cota de malha'])) {
    baseAc = 16
    formula = 'Cota de Malha (16)'
  } else if (hasAny(['meia-armadura', 'meia armadura'])) {
    const capped = Math.min(2, dexMod)
    baseAc = 15 + capped
    formula = `Meia-Armadura (15 + DES ${capped >= 0 ? `+${capped}` : capped})`
  } else if (hasAny(['peitoral'])) {
    const capped = Math.min(2, dexMod)
    baseAc = 14 + capped
    formula = `Peitoral (14 + DES ${capped >= 0 ? `+${capped}` : capped})`
  } else if (hasAny(['brunea'])) {
    const capped = Math.min(2, dexMod)
    baseAc = 14 + capped
    formula = `Brunea (14 + DES ${capped >= 0 ? `+${capped}` : capped})`
  } else if (hasAny(['gibão de peles', 'armadura de escamas'])) {
    const capped = Math.min(2, dexMod)
    baseAc = 12 + capped
    formula = `Armadura Média (12 + DES ${capped >= 0 ? `+${capped}` : capped})`
  } else if (hasAny(['couro batido'])) {
    baseAc = 12 + dexMod
    formula = `Couro Batido (12 + DES ${dexMod >= 0 ? `+${dexMod}` : dexMod})`
  } else if (hasAny(['armadura de couro', 'couro'])) {
    baseAc = 11 + dexMod
    formula = `Couro (11 + DES ${dexMod >= 0 ? `+${dexMod}` : dexMod})`
  } else if (params.className === 'Bárbaro') {
    baseAc = 10 + dexMod + conMod
    formula = `Defesa sem Armadura (10 + DES ${dexMod >= 0 ? `+${dexMod}` : dexMod} + CON ${conMod >= 0 ? `+${conMod}` : conMod})`
  } else if (params.className === 'Monge' && !hasShield) {
    baseAc = 10 + dexMod + wisMod
    formula = `Defesa sem Armadura (10 + DES ${dexMod >= 0 ? `+${dexMod}` : dexMod} + SAB ${wisMod >= 0 ? `+${wisMod}` : wisMod})`
  } else if (params.className === 'Feiticeiro' && params.subclass === 'Feitiçaria Dracônica') {
    baseAc = 13 + dexMod
    formula = `Resiliência Dracônica (13 + DES ${dexMod >= 0 ? `+${dexMod}` : dexMod})`
  }

  const shieldBonus = hasShield ? 2 : 0
  if (shieldBonus > 0) {
    formula += ' + Escudo (+2)'
  }

  return { total: Math.max(1, baseAc + shieldBonus), formula }
}

const FULL_CASTER_SLOTS: number[][] = [
  [2],
  [3],
  [4, 2],
  [4, 3],
  [4, 3, 2],
  [4, 3, 3],
  [4, 3, 3, 1],
  [4, 3, 3, 2],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 2, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 1, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 1, 1, 1],
  [4, 3, 3, 3, 3, 2, 2, 1, 1],
]

const HALF_CASTER_SLOTS: number[][] = [
  [2],
  [2],
  [3],
  [3],
  [4, 2],
  [4, 2],
  [4, 3],
  [4, 3],
  [4, 3, 2],
  [4, 3, 2],
  [4, 3, 3],
  [4, 3, 3],
  [4, 3, 3, 1],
  [4, 3, 3, 1],
  [4, 3, 3, 2],
  [4, 3, 3, 2],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 1],
  [4, 3, 3, 3, 2],
  [4, 3, 3, 3, 2],
]

const CLASS_CASTING_ABILITY: Record<string, { label: string; key: AbilityKey }> = {
  Bardo: { label: 'Carisma', key: 'charisma' },
  Bruxo: { label: 'Carisma', key: 'charisma' },
  Clérigo: { label: 'Sabedoria', key: 'wisdom' },
  Druida: { label: 'Sabedoria', key: 'wisdom' },
  Feiticeiro: { label: 'Carisma', key: 'charisma' },
  Guardião: { label: 'Sabedoria', key: 'wisdom' },
  Mago: { label: 'Inteligência', key: 'intelligence' },
  Paladino: { label: 'Carisma', key: 'charisma' },
}

export interface SpellProgressionInfo {
  casterType: 'full' | 'half' | 'pact' | 'none'
  slots: number[]
  pactSlots?: { count: number; circle: number }
  castingAbility?: string
  castingAbilityKey?: AbilityKey
  spellSaveDc?: number
  spellAttackBonus?: number
}

export function getClassSpellProgression(
  className: string | undefined,
  level: number,
  abilityScores?: Partial<Record<AbilityKey, number>>,
): SpellProgressionInfo {
  const lvl = Math.min(20, Math.max(1, level || 1))
  const prof = Math.ceil(lvl / 4) + 1
  const casting = className ? CLASS_CASTING_ABILITY[className] : undefined
  const score = casting && abilityScores ? (abilityScores[casting.key] ?? 10) : 10
  const mod = Math.floor((score - 10) / 2)
  const spellSaveDc = casting ? 8 + prof + mod : undefined
  const spellAttackBonus = casting ? prof + mod : undefined

  if (className === 'Bardo' || className === 'Clérigo' || className === 'Druida' || className === 'Feiticeiro' || className === 'Mago') {
    return {
      casterType: 'full',
      slots: FULL_CASTER_SLOTS[lvl - 1] ?? [2],
      castingAbility: casting?.label,
      castingAbilityKey: casting?.key,
      spellSaveDc,
      spellAttackBonus,
    }
  }

  if (className === 'Paladino' || className === 'Guardião') {
    return {
      casterType: 'half',
      slots: HALF_CASTER_SLOTS[lvl - 1] ?? [2],
      castingAbility: casting?.label,
      castingAbilityKey: casting?.key,
      spellSaveDc,
      spellAttackBonus,
    }
  }

  if (className === 'Bruxo') {
    const count = lvl === 1 ? 1 : lvl <= 10 ? 2 : lvl <= 16 ? 3 : 4
    const circle = Math.min(5, Math.ceil(lvl / 2))
    return {
      casterType: 'pact',
      slots: [],
      pactSlots: { count, circle },
      castingAbility: casting?.label,
      castingAbilityKey: casting?.key,
      spellSaveDc,
      spellAttackBonus,
    }
  }

  return { casterType: 'none', slots: [] }
}

export interface ClassLevelUpInfo {
  level: number
  proficiencyBonus: number
  asiCount: number
  asiPointsTotal: number
  isAsiLevel: boolean
  subclassUnlocked: boolean
  nextAsiLevel: number | null
}

export function getClassLevelUpInfo(className: string | undefined, level: number): ClassLevelUpInfo {
  const lvl = Math.min(20, Math.max(1, level || 1))
  const asiLevels =
    className === 'Guerreiro'
      ? [4, 6, 8, 12, 14, 16, 19]
      : className === 'Ladino'
        ? [4, 8, 10, 12, 16, 19]
        : [4, 8, 12, 16, 19]

  const unlockedAsis = asiLevels.filter((l) => l <= lvl)
  const nextAsiLevel = asiLevels.find((l) => l > lvl) ?? null
  return {
    level: lvl,
    proficiencyBonus: Math.ceil(lvl / 4) + 1,
    asiCount: unlockedAsis.length,
    asiPointsTotal: unlockedAsis.length * 2,
    isAsiLevel: asiLevels.includes(lvl),
    subclassUnlocked: lvl >= 3,
    nextAsiLevel,
  }
}

/**
 * Ordem de prioridade de atributos por classe (D&D 5e / 2024)
 * usada para distribuir automaticamente os valores rolados ou o Standard Array.
 */
export const CLASS_ABILITY_PRIORITY: Record<string, AbilityKey[]> = {
  Bárbaro: ['strength', 'constitution', 'dexterity', 'wisdom', 'charisma', 'intelligence'],
  Bardo: ['charisma', 'dexterity', 'constitution', 'wisdom', 'intelligence', 'strength'],
  Bruxo: ['charisma', 'constitution', 'dexterity', 'wisdom', 'intelligence', 'strength'],
  Clérigo: ['wisdom', 'constitution', 'strength', 'dexterity', 'charisma', 'intelligence'],
  Druida: ['wisdom', 'constitution', 'dexterity', 'intelligence', 'charisma', 'strength'],
  Feiticeiro: ['charisma', 'constitution', 'dexterity', 'wisdom', 'intelligence', 'strength'],
  Guardião: ['dexterity', 'wisdom', 'constitution', 'intelligence', 'strength', 'charisma'],
  Guerreiro: ['strength', 'constitution', 'dexterity', 'wisdom', 'charisma', 'intelligence'],
  Ladino: ['dexterity', 'constitution', 'intelligence', 'wisdom', 'charisma', 'strength'],
  Mago: ['intelligence', 'constitution', 'dexterity', 'wisdom', 'charisma', 'strength'],
  Monge: ['dexterity', 'wisdom', 'constitution', 'strength', 'intelligence', 'charisma'],
  Paladino: ['strength', 'charisma', 'constitution', 'wisdom', 'dexterity', 'intelligence'],
  'Gunner (Zaman)': ['dexterity', 'intelligence', 'constitution', 'wisdom', 'charisma', 'strength'],
}

/**
 * Kits iniciais de equipamento por classe inspirados nas opções A / B / Ouro do Livro do Jogador.
 */
export const KITS_INICIAIS_CLASSE: Record<string, ClassEquipmentKit[]> = {
  Bárbaro: [
    {
      id: 'A',
      label: 'Opção A · Arma Pesada',
      subtitle: 'Machado Grande + 4 Azagaias',
      items: ['Machado Grande', '4 Azagaias', 'Pacote de Explorador'],
    },
    {
      id: 'B',
      label: 'Opção B · Duas Armas',
      subtitle: '2 Machadinhas + Espada Longa',
      items: ['2 Machadinhas', 'Espada Longa', 'Pacote de Explorador'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '75 PO para compra livre',
      items: ['75 PO'],
    },
  ],
  Bardo: [
    {
      id: 'A',
      label: 'Opção A · Menestrel Clássico',
      subtitle: 'Rapieira + Alaúde + Couro',
      items: ['Armadura de Couro', 'Rapieira', 'Alaúde', 'Adaga', 'Pacote de Artista'],
    },
    {
      id: 'B',
      label: 'Opção B · Diplomata',
      subtitle: 'Espada Longa + Flauta + Couro',
      items: ['Armadura de Couro', 'Espada Longa', 'Flauta', 'Adaga', 'Pacote de Diplomata'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '100 PO para compra livre',
      items: ['100 PO'],
    },
  ],
  Bruxo: [
    {
      id: 'A',
      label: 'Opção A · Ocultista',
      subtitle: 'Foco Arcano + Adagas + Couro',
      items: ['Armadura de Couro', 'Foco Arcano', '2 Adagas', 'Pacote de Estudioso'],
    },
    {
      id: 'B',
      label: 'Opção B · Pacto da Lâmina',
      subtitle: 'Besta Leve + Foice + Couro',
      items: ['Armadura de Couro', 'Besta Leve', '20 Virotes', 'Foice', 'Foco Arcano', 'Pacote de Aventureiro'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '100 PO para compra livre',
      items: ['100 PO'],
    },
  ],
  Clérigo: [
    {
      id: 'A',
      label: 'Opção A · Guardião Sagrado',
      subtitle: 'Brunea + Escudo + Maça',
      items: ['Brunea', 'Escudo', 'Maça', 'Símbolo Sagrado', 'Pacote de Sacerdote'],
    },
    {
      id: 'B',
      label: 'Opção B · Cruzado Pesado',
      subtitle: 'Cota de Malha + Martelo de Guerra',
      items: ['Cota de Malha', 'Escudo', 'Martelo de Guerra', 'Símbolo Sagrado', 'Pacote de Explorador'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '110 PO para compra livre',
      items: ['110 PO'],
    },
  ],
  Druida: [
    {
      id: 'A',
      label: 'Opção A · Círculo Primal',
      subtitle: 'Couro + Escudo + Foco + Foice',
      items: ['Armadura de Couro', 'Escudo', 'Foco Druídico', 'Foice', 'Pacote de Explorador'],
    },
    {
      id: 'B',
      label: 'Opção B · Xamã dos Ermos',
      subtitle: 'Couro + Bordão + Cimitarra',
      items: ['Armadura de Couro', 'Bordão', 'Cimitarra', 'Foco Druídico', 'Pacote de Explorador'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '50 PO para compra livre',
      items: ['50 PO'],
    },
  ],
  Feiticeiro: [
    {
      id: 'A',
      label: 'Opção A · Conjurador Puro',
      subtitle: 'Foco Arcano + 2 Adagas',
      items: ['Foco Arcano', '2 Adagas', 'Pacote de Explorador'],
    },
    {
      id: 'B',
      label: 'Opção B · Atirador Arcano',
      subtitle: 'Besta Leve + 20 Virotes + Foco',
      items: ['Besta Leve', '20 Virotes', 'Foco Arcano', '2 Adagas', 'Pacote de Aventureiro'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '50 PO para compra livre',
      items: ['50 PO'],
    },
  ],
  Guardião: [
    {
      id: 'A',
      label: 'Opção A · Arqueiro dos Ermos',
      subtitle: 'Couro Batido + Arco Longo + 2 Espadas Curtas',
      items: ['Couro Batido', 'Arco Longo', '20 Flechas', '2 Espadas Curtas', 'Pacote de Explorador'],
    },
    {
      id: 'B',
      label: 'Opção B · Rastreador Pesado',
      subtitle: 'Brunea + Espada Longa + Arco Curto',
      items: ['Brunea', 'Espada Longa', 'Arco Curto', '20 Flechas', 'Pacote de Explorador'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '150 PO para compra livre',
      items: ['150 PO'],
    },
  ],
  Guerreiro: [
    {
      id: 'A',
      label: 'Opção A · Linha de Frente',
      subtitle: 'Cota de Malha + Espada Longa + Escudo',
      items: ['Cota de Malha', 'Espada Longa', 'Escudo', '2 Azagaias', 'Pacote de Aventureiro'],
    },
    {
      id: 'B',
      label: 'Opção B · Ágil & Longo Alcance',
      subtitle: 'Couro Batido + Arco Longo + Cimitarra',
      items: ['Couro Batido', 'Arco Longo', '20 Flechas', 'Cimitarra', 'Espada Curta', 'Pacote de Explorador'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '155 PO para compra livre',
      items: ['155 PO'],
    },
  ],
  Ladino: [
    {
      id: 'A',
      label: 'Opção A · Furtivo & Arco',
      subtitle: 'Couro + Espada Curta + Arco Curto',
      items: ['Armadura de Couro', '2 Adagas', 'Espada Curta', 'Arco Curto', '20 Flechas', 'Ferramentas de Ladrão', 'Pacote de Assaltante'],
    },
    {
      id: 'B',
      label: 'Opção B · Duelista Ágil',
      subtitle: 'Couro + Rapieira + 2 Adagas',
      items: ['Armadura de Couro', 'Rapieira', '2 Adagas', 'Ferramentas de Ladrão', 'Pacote de Aventureiro'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '100 PO para compra livre',
      items: ['100 PO'],
    },
  ],
  Mago: [
    {
      id: 'A',
      label: 'Opção A · Grimório & Cajado',
      subtitle: 'Grimório + Cajado Arcano + Adaga',
      items: ['Grimório', 'Cajado Arcano', 'Adaga', 'Pacote de Estudioso'],
    },
    {
      id: 'B',
      label: 'Opção B · Orbe & Besta Leve',
      subtitle: 'Grimório + Foco Arcano + Besta Leve',
      items: ['Grimório', 'Foco Arcano', 'Besta Leve', '20 Virotes', 'Adaga', 'Pacote de Estudioso'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '55 PO para compra livre',
      items: ['55 PO'],
    },
  ],
  Monge: [
    {
      id: 'A',
      label: 'Opção A · Punhos & Dardos',
      subtitle: 'Espada Curta + 10 Dardos',
      items: ['Espada Curta', '10 Dardos', 'Pacote de Explorador'],
    },
    {
      id: 'B',
      label: 'Opção B · Bastão Marcial',
      subtitle: 'Lança + 5 Adagas',
      items: ['Lança', '5 Adagas', 'Pacote de Aventureiro'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '50 PO para compra livre',
      items: ['50 PO'],
    },
  ],
  Paladino: [
    {
      id: 'A',
      label: 'Opção A · Espada & Escudo',
      subtitle: 'Cota de Malha + Escudo + Espada Longa',
      items: ['Cota de Malha', 'Escudo', 'Espada Longa', 'Símbolo Sagrado', 'Pacote de Sacerdote'],
    },
    {
      id: 'B',
      label: 'Opção B · Duas Mãos',
      subtitle: 'Cota de Malha + Espada Grande + 5 Azagaias',
      items: ['Cota de Malha', 'Espada Grande', '5 Azagaias', 'Símbolo Sagrado', 'Pacote de Explorador'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '150 PO para compra livre',
      items: ['150 PO'],
    },
  ],
  'Gunner (Zaman)': [
    {
      id: 'A',
      label: 'Opção A · Pistoleiro Ágil',
      subtitle: 'Couro Batido + Revolver (Zaman) + Munição',
      items: ['Couro Batido', 'Revolver (Zaman)', 'Munição', 'Kit de Ferramentas'],
    },
    {
      id: 'B',
      label: 'Opção B · Atirador de Longo Alcance',
      subtitle: 'Couro Batido + Rifle + Adaga + Munição',
      items: ['Couro Batido', 'Rifle (Zaman)', 'Adaga', 'Munição', 'Pacote de Explorador'],
    },
    {
      id: 'C',
      label: 'Opção C · Ouro Inicial',
      subtitle: '150 PO para compra livre',
      items: ['150 PO'],
    },
  ],
}
