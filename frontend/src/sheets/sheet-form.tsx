import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeftRight, Backpack, BookOpen, Calculator, Check, Dices, Footprints, Heart, Info, Languages, Layers, Minus, Plus, Shield, Sparkles, Star, Swords, Trash2, User, Wand2 } from 'lucide-react'
import { ClassMiniDeck } from '@/components/class-mini-deck'
import { ItemMagiaCard } from '@/components/item-magia-card'
import { CLASSES_DETALHES } from '@/data/classes-5e-detalhes'
import { ITENS_PRESETS, MAGIAS_PRESETS, SUBCLASSES_2024 } from '@/data/compendio-5e'
import { MAESTRIAS_DETALHES, MAGIAS_DETALHES } from '@/data/compendio-5e-detalhes'
import {
  CLASS_ABILITY_PRIORITY,
  IDIOMAS_PADRAO_5E,
  IDIOMAS_RAROS_5E,
  KITS_INICIAIS_CLASSE,
  calcDndArmorClass,
  calcDndHitPointsMax,
  getClassLevelUpInfo,
  getClassSpellProgression,
  type AbilityKey,
} from '@/data/kits-iniciais-5e'
import { RPG_ILLUSTRATIONS, RPG_ILLUSTRATION_KEYS } from '@/data/rpg-card-illustrations'
import { RACAS_5E_LISTA, RACAS_DETALHES, SUBCLASSES_DETALHES } from '@/data/subclasses-5e-detalhes'
import {
  ANTECEDENTES_2024_DETALHES,
  TALENTOS_ORIGEM_2024_LISTA,
  TALENTOS_ORIGEM_DETALHES,
} from '@/data/origens-5e-detalhes'
import { SubclassDetailsDialog } from '@/components/subclass-details-dialog'
import { COC_PERICIAS_PRESETS } from '@/data/compendio-coc7e'
import type { SheetMesaNivelDto, SheetTemplateDto, TemplateField } from './types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

const ABILITY_META: Record<string, { abbr: string; color: string }> = {
  strength: { abbr: 'FOR', color: 'text-rose-500' },
  dexterity: { abbr: 'DES', color: 'text-emerald-500' },
  constitution: { abbr: 'CON', color: 'text-amber-500' },
  size: { abbr: 'TAM', color: 'text-orange-500' },
  appearance: { abbr: 'APA', color: 'text-pink-400' },
  intelligence: { abbr: 'INT', color: 'text-sky-500' },
  wisdom: { abbr: 'SAB', color: 'text-violet-500' },
  power: { abbr: 'POD', color: 'text-indigo-500' },
  education: { abbr: 'EDU', color: 'text-teal-500' },
  luck: { abbr: 'SORTE', color: 'text-yellow-500' },
  charisma: { abbr: 'CAR', color: 'text-pink-500' },
}

const ABILITY_KEYS = new Set(Object.keys(ABILITY_META))

const PT_ABILITY_TO_KEY: Record<string, AbilityKey> = {
  Força: 'strength',
  Destreza: 'dexterity',
  Constituição: 'constitution',
  Inteligência: 'intelligence',
  Sabedoria: 'wisdom',
  Carisma: 'charisma',
}

function getRaceAbilityBonuses(raceName?: string): Partial<Record<AbilityKey, number>> {
  if (!raceName) return {}
  return RACAS_DETALHES[raceName]?.bonusAtributos ?? {}
}

function getBackgroundAbilityBonuses(bgName?: string): Partial<Record<AbilityKey, number>> {
  if (!bgName) return {}
  const bg = ANTECEDENTES_2024_DETALHES[bgName]
  if (!bg) return {}
  const result: Partial<Record<AbilityKey, number>> = {}
  for (const attr of bg.atributos) {
    const key = PT_ABILITY_TO_KEY[attr]
    if (key) result[key] = (result[key] ?? 0) + 1
  }
  return result
}

function formatBonusSummary(bonuses: Partial<Record<AbilityKey, number>>): string {
  return (Object.entries(bonuses) as Array<[AbilityKey, number]>)
    .filter(([, v]) => v > 0)
    .map(([k, v]) => `+${v} ${ABILITY_META[k]?.abbr ?? k}`)
    .join(', ')
}

const MULTICLASS_OPTIONS = [
  'Bárbaro',
  'Bardo',
  'Bruxo',
  'Clérigo',
  'Druida',
  'Feiticeiro',
  'Guardião',
  'Guerreiro',
  'Ladino',
  'Mago',
  'Monge',
  'Paladino',
  'Gunner (Zaman)',
]

interface MulticlassEntry {
  classe: string
  subclasse: string
  nivel: number
}

function parseMulticlass(raw: string): MulticlassEntry[] {
  if (!raw.trim()) return []
  return raw
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const m = part.match(/^(.+?)(?:\s*\(([^)]+)\))?\s+(\d+)$/)
      if (m) {
        return { classe: m[1].trim(), subclasse: (m[2] ?? '').trim(), nivel: Number(m[3]) || 1 }
      }
      return { classe: part, subclasse: '', nivel: 1 }
    })
}

function serializeMulticlass(entries: MulticlassEntry[]): string {
  return entries
    .filter((e) => e.classe.trim())
    .map((e) =>
      e.subclasse.trim()
        ? `${e.classe.trim()} (${e.subclasse.trim()}) ${e.nivel}`
        : `${e.classe.trim()} ${e.nivel}`,
    )
    .join(', ')
}

function parseEquipmentList(raw: string): string[] {
  if (!raw.trim()) return []
  return raw
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function serializeEquipmentList(items: string[]): string {
  return items.map((i) => i.trim()).filter(Boolean).join(', ')
}

function formatCocThresholds(raw: string): string | null {
  const n = Number(raw)
  if (!raw || Number.isNaN(n)) return null
  return `${Math.floor(n / 2)} / ${Math.floor(n / 5)}`
}

function calcCocDerived(forVal: number, conVal: number, tamVal: number, desVal: number, podVal: number) {
  const pv = Math.max(1, Math.floor((conVal + tamVal) / 10))
  const pm = Math.floor(podVal / 5)
  const san = podVal
  let mov = 8
  if (forVal < tamVal && desVal < tamVal) mov = 7
  else if (forVal > tamVal && desVal > tamVal) mov = 9
  const sum = forVal + tamVal
  let de = '0'
  let corpo = 0
  if (sum <= 64) { de = '-2'; corpo = -2 }
  else if (sum <= 84) { de = '-1'; corpo = -1 }
  else if (sum <= 124) { de = '0'; corpo = 0 }
  else if (sum <= 164) { de = '+1D4'; corpo = 1 }
  else { de = '+1D6'; corpo = 2 }
  return { pv, pm, san, mov, de, corpo }
}

const COC_ARQUETIPOS: ArquetipoPreset[] = [
  {
    label: 'Detetive Particular',
    name: 'Jack Malone',
    values: {
      occupation: 'Detetive Particular',
      era: 'Década de 1920',
      age: '34',
      strength: '60',
      constitution: '65',
      size: '65',
      dexterity: '70',
      appearance: '55',
      intelligence: '75',
      power: '60',
      education: '65',
      luck: '55',
      hitPointsMax: '13',
      sanity: '60',
      magicPoints: '12',
      moveRate: '8',
      damageBonus: '+1D4',
      build: '1',
      skills: 'Encontrar 65%, Armas de Fogo 60%, Lutar 55%, Furtividade 50%, Direito 45%',
      equipment: 'Revólver .38, Sobretudo, Bloco de Notas, Lanterna',
    },
  },
  {
    label: 'Ocultista',
    name: 'Evelyn Vance',
    values: {
      occupation: 'Ocultista',
      era: 'Década de 1920',
      age: '29',
      strength: '40',
      constitution: '50',
      size: '55',
      dexterity: '55',
      appearance: '60',
      intelligence: '80',
      power: '75',
      education: '80',
      luck: '60',
      hitPointsMax: '10',
      sanity: '75',
      magicPoints: '15',
      moveRate: '8',
      damageBonus: '0',
      build: '0',
      skills: 'Ocultismo 70%, Usar Bibliotecas 70%, História 60%, Encontrar 55%',
      equipment: 'Tomo Antigo, Lanterna, Adaga Ritualística, Diário',
    },
  },
  {
    label: 'Médico',
    name: 'Dr. Arthur Pendelton',
    values: {
      occupation: 'Médico',
      era: 'Década de 1920',
      age: '41',
      strength: '50',
      constitution: '60',
      size: '60',
      dexterity: '65',
      appearance: '55',
      intelligence: '75',
      power: '65',
      education: '85',
      luck: '50',
      hitPointsMax: '12',
      sanity: '65',
      magicPoints: '13',
      moveRate: '8',
      damageBonus: '0',
      build: '0',
      skills: 'Medicina 75%, Primeiros Socorros 70%, Ciência 60%, Psicologia 55%',
      equipment: 'Maleta Médica, Bisturi, Éter, Estetoscópio',
    },
  },
  {
    label: 'Jornalista',
    name: 'Clara Whitmore',
    values: {
      occupation: 'Jornalista',
      era: 'Década de 1920',
      age: '27',
      strength: '45',
      constitution: '55',
      size: '50',
      dexterity: '65',
      appearance: '70',
      intelligence: '75',
      power: '60',
      education: '70',
      luck: '65',
      hitPointsMax: '10',
      sanity: '60',
      magicPoints: '12',
      moveRate: '9',
      damageBonus: '0',
      build: '0',
      skills: 'Charme 65%, Persuadir 60%, Usar Bibliotecas 60%, Encontrar 60%, Escutar 55%',
      equipment: 'Câmera Fotográfica, Bloco de Anotações, Caneta-Tinteiro',
    },
  },
]
function formatMod(raw: string): string | null {
  const n = Number(raw)
  if (!raw || Number.isNaN(n)) return null
  const mod = Math.floor((n - 10) / 2)
  return mod >= 0 ? `+${mod}` : `${mod}`
}

interface ArquetipoPreset {
  label: string
  name: string
  values: Record<string, string>
}

const ARQUETIPOS: ArquetipoPreset[] = [
  {
    label: 'Bárbaro',
    name: 'Thokk Fúria',
    values: {
      species: 'Golias',
      race: 'Golias',
      class: 'Bárbaro',
      subclass: 'Trilha do Berserker',
      level: '1',
      background: 'Fazendeiro',
      originFeat: 'Vigoroso',
      strength: '16',
      dexterity: '14',
      constitution: '16',
      intelligence: '8',
      wisdom: '12',
      charisma: '10',
      hitPointsMax: '15',
      armorClass: '15',
      speed: '10',
      proficiencyBonus: '2',
      weaponMastery: 'Machado Grande (Trespassar), Azagaia (Lentidão)',
      equipment: 'Machado Grande, 4 Azagaias, Pacote de Explorador',
    },
  },
  {
    label: 'Bardo',
    name: 'Dorian Lira',
    values: {
      species: 'Elfo',
      race: 'Elfo',
      class: 'Bardo',
      subclass: 'Colégio da Bravura',
      level: '1',
      background: 'Artista',
      originFeat: 'Músico',
      strength: '8',
      dexterity: '14',
      constitution: '14',
      intelligence: '10',
      wisdom: '12',
      charisma: '16',
      hitPointsMax: '10',
      armorClass: '14',
      speed: '9',
      proficiencyBonus: '2',
      equipment: 'Armadura de Couro, Rapieira, Alaúde, Adaga',
      spells: 'Zombaria Viciosa, Ilusão Menor, Palavra Curativa, Onda Trovejante',
    },
  },
  {
    label: 'Bruxo',
    name: 'Malakor Véu',
    values: {
      species: 'Tiefling',
      race: 'Tiefling',
      class: 'Bruxo',
      subclass: 'Patrono Ínfero',
      level: '1',
      background: 'Charlatão',
      originFeat: 'Habilidoso',
      strength: '8',
      dexterity: '14',
      constitution: '14',
      intelligence: '12',
      wisdom: '10',
      charisma: '16',
      hitPointsMax: '10',
      armorClass: '13',
      speed: '9',
      proficiencyBonus: '2',
      equipment: 'Armadura de Couro, Foco Arcano, Adaga',
      spells: 'Rajada Mística, Prestidigitação, Bruxaria, Armadura de Agathys',
    },
  },
  {
    label: 'Druida',
    name: 'Sylva Carvalho',
    values: {
      species: 'Elfo',
      race: 'Elfo',
      class: 'Druida',
      subclass: 'Círculo da Lua',
      level: '1',
      background: 'Eremita',
      originFeat: 'Curandeiro',
      strength: '10',
      dexterity: '14',
      constitution: '14',
      intelligence: '12',
      wisdom: '16',
      charisma: '8',
      hitPointsMax: '10',
      armorClass: '14',
      speed: '9',
      proficiencyBonus: '2',
      equipment: 'Armadura de Couro, Escudo, Foco Druídico, Foice',
      spells: 'Chicote de Espinhos, Orientação, Enredar, Curar Ferimentos',
    },
  },
  {
    label: 'Feiticeiro',
    name: 'Ignis Drakon',
    values: {
      species: 'Draconato',
      race: 'Draconato',
      class: 'Feiticeiro',
      subclass: 'Feitiçaria Dracônica',
      level: '1',
      background: 'Nobre',
      originFeat: 'Habilidoso',
      strength: '10',
      dexterity: '14',
      constitution: '14',
      intelligence: '8',
      wisdom: '12',
      charisma: '16',
      hitPointsMax: '8',
      armorClass: '13',
      speed: '9',
      proficiencyBonus: '2',
      equipment: 'Foco Arcano, 2 Adagas, Pacote de Explorador',
      spells: 'Raio de Fogo, Mãos Mágicas, Mísseis Mágicos, Escudo Arcano',
    },
  },
  {
    label: 'Guardião',
    name: 'Kael Sombra',
    values: {
      species: 'Humano',
      race: 'Humano',
      class: 'Guardião',
      subclass: 'Caçador',
      level: '1',
      background: 'Guia',
      originFeat: 'Iniciado em Magia (Druida)',
      strength: '10',
      dexterity: '16',
      constitution: '14',
      intelligence: '12',
      wisdom: '14',
      charisma: '8',
      hitPointsMax: '12',
      armorClass: '15',
      speed: '9',
      proficiencyBonus: '2',
      weaponMastery: 'Arco Longo (Lentidão), Espada Curta (Afligir)',
      equipment: 'Couro Batido, Arco Longo, 20 Flechas, 2 Espadas Curtas',
      spells: 'Marca do Caçador, Bom Fruto',
    },
  },
  {
    label: 'Monge',
    name: 'Shen Lótus',
    values: {
      species: 'Humano',
      race: 'Humano',
      class: 'Monge',
      subclass: 'Combatente da Mão Espalmada',
      level: '1',
      background: 'Escriba',
      originFeat: 'Habilidoso',
      strength: '10',
      dexterity: '16',
      constitution: '14',
      intelligence: '8',
      wisdom: '16',
      charisma: '10',
      hitPointsMax: '10',
      armorClass: '16',
      speed: '9',
      proficiencyBonus: '2',
      weaponMastery: 'Adaga (Ágil)',
      equipment: 'Espada Curta, 10 Dardos, Pacote de Explorador',
    },
  },
  {
    label: 'Paladino',
    name: 'Seraphina Aurora',
    values: {
      species: 'Aasimar',
      race: 'Aasimar',
      class: 'Paladino',
      subclass: 'Juramento da Devoção',
      level: '1',
      background: 'Nobre',
      originFeat: 'Habilidoso',
      strength: '16',
      dexterity: '10',
      constitution: '14',
      intelligence: '8',
      wisdom: '12',
      charisma: '15',
      hitPointsMax: '12',
      armorClass: '18',
      speed: '9',
      proficiencyBonus: '2',
      weaponMastery: 'Espada Longa (Drenar), Azagaia (Lentidão)',
      equipment: 'Cota de Malha, Escudo, Espada Longa, Símbolo Sagrado',
      spells: 'Bênção, Destruição Divina, Escudo da Fé',
    },
  },
  {
    label: 'Guerreiro',
    name: 'Kaelen Valor',
    values: {
      species: 'Humano',
      race: 'Humano',
      class: 'Guerreiro',
      subclass: 'Campeão',
      level: '1',
      background: 'Soldado',
      originFeat: 'Atacante Selvagem',
      strength: '16',
      dexterity: '14',
      constitution: '14',
      intelligence: '10',
      wisdom: '12',
      charisma: '8',
      hitPointsMax: '12',
      armorClass: '16',
      speed: '9',
      proficiencyBonus: '2',
      weaponMastery: 'Espada Longa (Drenar), Arco Longo (Lentidão)',
      equipment: 'Cota de Malha, Espada Longa, Escudo, Arco Longo',
    },
  },
  {
    label: 'Mago',
    name: 'Lyra Arcanis',
    values: {
      species: 'Elfo',
      race: 'Elfo',
      class: 'Mago',
      subclass: 'Evocador',
      level: '1',
      background: 'Sábio',
      originFeat: 'Iniciado em Magia (Mago)',
      strength: '8',
      dexterity: '14',
      constitution: '13',
      intelligence: '16',
      wisdom: '12',
      charisma: '10',
      hitPointsMax: '7',
      armorClass: '12',
      speed: '9',
      proficiencyBonus: '2',
      equipment: 'Grimório, Foco Arcano, Adaga',
      spells: 'Raio de Fogo, Mãos Mágicas, Mísseis Mágicos, Escudo Arcano',
    },
  },
  {
    label: 'Ladino',
    name: 'Vex Sombra',
    values: {
      species: 'Halfling',
      race: 'Halfling',
      class: 'Ladino',
      subclass: 'Assassino',
      level: '1',
      background: 'Criminoso',
      originFeat: 'Alerta',
      strength: '8',
      dexterity: '16',
      constitution: '14',
      intelligence: '12',
      wisdom: '13',
      charisma: '10',
      hitPointsMax: '10',
      armorClass: '14',
      speed: '9',
      proficiencyBonus: '2',
      weaponMastery: 'Adaga (Ágil), Espada Curta (Afligir)',
      equipment: 'Armadura de Couro, 2 Adagas, Espada Curta, Ferramentas de Ladrão',
    },
  },
  {
    label: 'Clérigo',
    name: 'Aldric Solis',
    values: {
      species: 'Anão',
      race: 'Anão',
      class: 'Clérigo',
      subclass: 'Domínio da Vida',
      level: '1',
      background: 'Acólito',
      originFeat: 'Iniciado em Magia (Clérigo)',
      strength: '14',
      dexterity: '10',
      constitution: '14',
      intelligence: '8',
      wisdom: '16',
      charisma: '12',
      hitPointsMax: '10',
      armorClass: '16',
      speed: '9',
      proficiencyBonus: '2',
      equipment: 'Brunea, Escudo, Maça, Símbolo Sagrado',
      spells: 'Chama Sagrada, Orientação, Bênção, Curar Ferimentos',
    },
  },
  {
    label: 'Gunner (Zaman)',
    name: 'Cassian Flint',
    values: {
      species: 'Humano',
      race: 'Humano',
      class: 'Gunner (Zaman)',
      subclass: "Deadeye's Creed",
      level: '1',
      background: 'Andarilho',
      originFeat: 'Sortudo',
      strength: '10',
      dexterity: '16',
      constitution: '14',
      intelligence: '12',
      wisdom: '14',
      charisma: '8',
      hitPointsMax: '10',
      armorClass: '15',
      speed: '9',
      proficiencyBonus: '2',
      weaponMastery: 'Revolver (Reload 6), Rifle (Reload 4)',
      equipment: 'Couro Batido, Revolver (Zaman), Munição, Kit de Ferramentas',
    },
  },
]

const MAGIC_SCHOOL_MAP = new Map(MAGIAS_PRESETS.map((m) => [m.nome.toLowerCase(), m]))

const RACE_ILLUSTRATION_MAP: Record<string, string> = {
  Aasimar: 'cura',
  Anão: 'martelo',
  Draconato: 'fogo',
  Elfo: 'arco',
  Gnomo: 'arcano',
  Golias: 'machado',
  Halfling: 'adaga',
  Humano: 'espada',
  'Meio-Elfo': 'varinha',
  'Meio-Orc': 'machado',
  Orc: 'machado',
  Tiefling: 'necromancia',
}

const BG_ILLUSTRATION_MAP: Record<string, string> = {
  Acólito: 'cura',
  Andarilho: 'mochila',
  Artesão: 'martelo',
  Artista: 'varinha',
  Charlatão: 'adaga',
  Criminoso: 'adaga',
  Eremita: 'gelo',
  Escriba: 'pergaminho',
  Fazendeiro: 'machado',
  Guarda: 'escudo',
  Guia: 'arco',
  Marinheiro: 'lanca',
  Mercador: 'anel',
  Nobre: 'anel',
  Sábio: 'pergaminho',
  Soldado: 'espada',
}

export interface SheetFormSubmit {
  name: string
  values: Record<string, unknown>
}

interface SheetFormProps {
  template: SheetTemplateDto
  initialName?: string
  initialValues?: Record<string, unknown>
  mesaNivel?: SheetMesaNivelDto | null
  onSubmit: (submit: SheetFormSubmit) => void
  disabled?: boolean
}

function toInputString(value: unknown): string {
  if (value === undefined || value === null) return ''
  return String(value)
}

function FieldInput({
  field,
  value,
  onChange,
  maxOverride,
}: {
  field: TemplateField
  value: string
  onChange: (value: string) => void
  maxOverride?: number
}) {
  const id = `field-${field.key}`
  const common = { id, value, onChange: (e: { target: { value: string } }) => onChange(e.target.value) }

  if (field.type === 'checkbox') {
    return (
      <input
        id={id}
        type="checkbox"
        className="h-4 w-4 accent-primary"
        checked={value === 'true'}
        onChange={(e) => onChange(e.target.checked ? 'true' : '')}
      />
    )
  }

  if (field.type === 'checklist') {
    const selected = value ? value.split(',') : []
    return (
      <div className="flex flex-wrap gap-3" role="group" aria-label={field.label}>
        {(field.options ?? []).map((option) => {
          const optionId = `field-${field.key}-${option}`
          return (
            <div key={option} className="flex items-center gap-1">
              <input
                id={optionId}
                type="checkbox"
                aria-label={`${field.label}: ${option}`}
                className="h-4 w-4 accent-primary"
                checked={selected.includes(option)}
                onChange={(e) => {
                  const next = e.target.checked
                    ? [...selected, option]
                    : selected.filter((o) => o !== option)
                  onChange(next.join(','))
                }}
              />
              <Label htmlFor={optionId} className="font-normal">
                {option}
              </Label>
            </div>
          )
        })}
      </div>
    )
  }

  if (field.type === 'textarea') {
    return (
      <textarea
        {...common}
        rows={3}
        className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground"
      />
    )
  }

  if (field.type === 'select') {
    return (
      <select
        {...common}
        className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground"
      >
        <option value="">—</option>
        {field.options?.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    )
  }

  if (field.type === 'number') {
    const effectiveMax = maxOverride ?? field.max
    const numericVal = value === '' ? null : Number(value)
    const step = (delta: number) => {
      const current = value === '' ? (field.min ?? 0) : Number(value)
      const base = Number.isNaN(current) ? (field.min ?? 0) : current
      let next = value === '' && delta > 0 ? (field.min ?? 1) : base + delta
      if (field.min !== undefined) next = Math.max(field.min, next)
      if (effectiveMax !== undefined) next = Math.min(effectiveMax, next)
      onChange(String(next))
    }

    return (
      <div className="flex items-center gap-1">
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label={`Diminuir ${field.label}`}
          className="h-9 w-8 shrink-0 rounded-lg px-0"
          disabled={field.min !== undefined && numericVal !== null && numericVal <= field.min}
          onClick={() => step(-1)}
        >
          <Minus className="h-3.5 w-3.5" />
        </Button>
        <Input
          {...common}
          type="number"
          min={field.min}
          max={effectiveMax}
          required={field.required}
          className="min-w-0 flex-1 px-1.5 text-center font-semibold tabular-nums"
        />
        <Button
          type="button"
          size="icon"
          variant="outline"
          aria-label={`Aumentar ${field.label}`}
          className="h-9 w-8 shrink-0 rounded-lg px-0"
          disabled={effectiveMax !== undefined && numericVal !== null && numericVal >= effectiveMax}
          onClick={() => step(1)}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>
    )
  }

  return (
    <Input
      {...common}
      type="text"
      required={field.required}
    />
  )
}

function roll4d6DropLowest(): { total: number; dice: number[]; droppedIndex: number } {
  const dice = Array.from({ length: 4 }, () => Math.floor(Math.random() * 6) + 1)
  let droppedIndex = 0
  for (let i = 1; i < dice.length; i++) {
    if (dice[i] < dice[droppedIndex]) droppedIndex = i
  }
  const total = dice.reduce((acc, d, idx) => (idx === droppedIndex ? acc : acc + d), 0)
  return { total, dice, droppedIndex }
}

export function SheetForm({ template, initialName = '', initialValues = {}, mesaNivel = null, onSubmit, disabled }: SheetFormProps) {
  const [name, setName] = useState(initialName)
  const [newEquipment, setNewEquipment] = useState('')
  const [equipmentSearch, setEquipmentSearch] = useState('')
  const [lastAddedFeedback, setLastAddedFeedback] = useState<string | null>(null)
  const [newSpell, setNewSpell] = useState('')
  const [spellSearch, setSpellSearch] = useState('')
  const [newSkill, setNewSkill] = useState('')
  const [newLanguage, setNewLanguage] = useState('')
  const [selectedDeckClass, setSelectedDeckClass] = useState<string>(() =>
    toInputString(initialValues.class) || 'Guerreiro',
  )
  const [deckFeedback, setDeckFeedback] = useState<string | null>(null)
  const [showClassCards, setShowClassCards] = useState(true)
  const [showSpeciesCards, setShowSpeciesCards] = useState(true)
  const [showBackgroundCards, setShowBackgroundCards] = useState(true)
  const [showOriginFeatCards, setShowOriginFeatCards] = useState(true)
  const [showSubclassCards, setShowSubclassCards] = useState(true)
  const [showAllMasteries, setShowAllMasteries] = useState(true)
  const [showSpellCatalogCards, setShowSpellCatalogCards] = useState(true)
  const [showMoreSpells, setShowMoreSpells] = useState(false)
  const [showEquipmentCatalogCards, setShowEquipmentCatalogCards] = useState(true)
  const [showMoreEquipment, setShowMoreEquipment] = useState(false)
  const [newMastery, setNewMastery] = useState('')
  const [actionFlash, setActionFlash] = useState<string | null>(null)

  useEffect(() => {
    if (!actionFlash) return
    const timer = window.setTimeout(() => setActionFlash(null), 2400)
    return () => window.clearTimeout(timer)
  }, [actionFlash])
  const [subclassDialog, setSubclassDialog] = useState<{
    classe: string
    selected: string
    onSelect?: (sub: string) => void
  } | null>(null)
  const [rolledBreakdown, setRolledBreakdown] = useState<
    Array<{ key: AbilityKey; abbr: string; total: number; dice: number[]; droppedIndex: number }> | null
  >(null)
  const [swapSourceKey, setSwapSourceKey] = useState<AbilityKey | null>(null)
  const appliedRaceBonusesRef = useRef<Partial<Record<AbilityKey, number>>>(
    getRaceAbilityBonuses(toInputString(initialValues.species) || toInputString(initialValues.race)),
  )
  const appliedBgBonusesRef = useRef<Partial<Record<AbilityKey, number>>>(
    getBackgroundAbilityBonuses(toInputString(initialValues.background)),
  )
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    for (const section of template.fields.sections) {
      for (const field of section.fields) {
        initial[field.key] = toInputString(initialValues[field.key])
      }
    }
    return initial
  })

  function applyBonusDelta(
    next: Record<string, string>,
    prevBonuses: Partial<Record<AbilityKey, number>>,
    nextBonuses: Partial<Record<AbilityKey, number>>,
  ): void {
    if (isCoC) return
    for (const key of Object.keys(ABILITY_META) as AbilityKey[]) {
      const prevB = prevBonuses[key] ?? 0
      const nextB = nextBonuses[key] ?? 0
      if (prevB === nextB) continue
      const raw = next[key]
      if (raw === undefined || raw === '') continue
      const num = Number(raw)
      if (Number.isNaN(num)) continue
      const updated = Math.max(1, Math.min(20, num - prevB + nextB))
      next[key] = String(updated)
    }
  }

  function hasFieldInTemplate(key: string): boolean {
    return template.fields.sections.some((s) => s.fields.some((f) => f.key === key))
  }

  function setField(key: string, value: string): void {
    if (key === 'species' || key === 'race') {
      const nextRaceBonuses = getRaceAbilityBonuses(value)
      const prevRaceBonuses = appliedRaceBonusesRef.current
      appliedRaceBonusesRef.current = nextRaceBonuses
      setValues((prev) => {
        const next: Record<string, string> = { ...prev, [key]: value }
        applyBonusDelta(next, prevRaceBonuses, nextRaceBonuses)
        if (value !== 'Humano') {
          const bg = prev.background ? ANTECEDENTES_2024_DETALHES[prev.background] : undefined
          if (bg) {
            next.originFeat = bg.talentoOrigem
          }
        }
        const raceDet = RACAS_DETALHES[value]
        if (raceDet && hasFieldInTemplate('speed')) {
          next.speed = raceDet.deslocamento
        }
        return applyDefenseFormulas(next)
      })
      return
    }

    if (key === 'background') {
      const nextBgBonuses = getBackgroundAbilityBonuses(value)
      const prevBgBonuses = appliedBgBonusesRef.current
      appliedBgBonusesRef.current = nextBgBonuses
      setValues((prev) => {
        const next: Record<string, string> = { ...prev, [key]: value }
        applyBonusDelta(next, prevBgBonuses, nextBgBonuses)
        const bg = ANTECEDENTES_2024_DETALHES[value]
        if (bg) {
          next.originFeat = bg.talentoOrigem
        }
        return applyDefenseFormulas(next)
      })
      return
    }

    setValues((prev) => {
      const next = { ...prev, [key]: value }
      if (key === 'class') {
        if (value) {
          setSelectedDeckClass(value)
        }
        const validSubs = SUBCLASSES_2024[value] ?? []
        if (prev.subclass && !validSubs.includes(prev.subclass)) {
          next.subclass = ''
        }
        return applyDefenseFormulas(next)
      }
      if (key === 'level' && !isCoC) {
        const prevLevel = Number(prev.level) || 1
        const nextLevel = Number(value) || 1
        const prevAutoProf = String(Math.ceil(prevLevel / 4) + 1)
        if (!prev.proficiencyBonus || prev.proficiencyBonus === prevAutoProf) {
          next.proficiencyBonus = String(Math.ceil(nextLevel / 4) + 1)
        }
        return applyDefenseFormulas(next)
      }
      if (
        key === 'subclass' ||
        key === 'originFeat' ||
        key === 'constitution' ||
        key === 'dexterity' ||
        key === 'wisdom'
      ) {
        return applyDefenseFormulas(next)
      }
      return next
    })
  }

  function buildValues(): Record<string, unknown> {
    const result: Record<string, unknown> = {}
    for (const section of template.fields.sections) {
      for (const field of section.fields) {
        const raw = values[field.key]
        if (field.type === 'checkbox') {
          result[field.key] = raw === 'true'
          continue
        }
        if (field.type === 'checklist') {
          const arr = raw ? raw.split(',').filter(Boolean) : []
          if (arr.length > 0) result[field.key] = arr
          continue
        }
        if (raw === '' || raw === undefined) continue
        result[field.key] = field.type === 'number' ? Number(raw) : raw
      }
    }
    return result
  }

  function handleSubmit(event: FormEvent): void {
    event.preventDefault()
    onSubmit({ name, values: buildValues() })
  }

  function applyDefenseFormulas(next: Record<string, string>): Record<string, string> {
    if (isCoC) return next
    const hasHpField = 'hitPointsMax' in next || template.fields.sections.some((s) => s.fields.some((f) => f.key === 'hitPointsMax'))
    const hasAcField = 'armorClass' in next || template.fields.sections.some((s) => s.fields.some((f) => f.key === 'armorClass'))
    const conScore = Number(next.constitution) || 10
    const dexScore = Number(next.dexterity) || 10
    const wisScore = Number(next.wisdom) || 10
    const level = Number(next.level) || 1
    const updated = { ...next }
    if (hasHpField && next.class) {
      const hp = calcDndHitPointsMax({
        className: next.class,
        level,
        conScore,
        species: next.species || next.race,
        originFeat: next.originFeat,
      })
      updated.hitPointsMax = String(hp.total)
    }
    if (hasAcField && (next.class || next.equipment || next.dexterity)) {
      const ac = calcDndArmorClass({
        className: next.class,
        subclass: next.subclass,
        dexScore,
        conScore,
        wisScore,
        equipment: next.equipment,
      })
      updated.armorClass = String(ac.total)
    }
    return updated
  }

  function recalculateDefenseFromBooks(): void {
    setValues((prev) => applyDefenseFormulas(prev))
    setActionFlash('calc-defense')
  }

  function applyArquetipo(preset: ArquetipoPreset): void {
    if (!name.trim()) setName(preset.name)
    appliedRaceBonusesRef.current = getRaceAbilityBonuses(preset.values.species || preset.values.race)
    appliedBgBonusesRef.current = getBackgroundAbilityBonuses(preset.values.background)
    setValues((prev) => {
      const next = { ...prev }
      for (const [k, v] of Object.entries(preset.values)) {
        if (k in next || template.fields.sections.some((s) => s.fields.some((f) => f.key === k))) {
          next[k] = v
        }
      }
      return applyDefenseFormulas(next)
    })
    setSelectedDeckClass(preset.values.class || preset.label)
    setDeckFeedback(`Mini Deck de ${preset.label} atribuído!`)
  }

  function applyClassKit(preset: ArquetipoPreset, feedbackMessage?: string | null): void {
    const kitKeys = new Set([
      'class',
      'subclass',
      'hitPointsMax',
      'armorClass',
      'proficiencyBonus',
      'weaponMastery',
      'equipment',
      'spells',
    ])
    setValues((prev) => {
      const next = { ...prev }
      for (const [k, v] of Object.entries(preset.values)) {
        if (!kitKeys.has(k)) continue
        if (k in next || template.fields.sections.some((s) => s.fields.some((f) => f.key === k))) {
          next[k] = v
        }
      }
      if (!next.level) next.level = preset.values.level || '1'
      return applyDefenseFormulas(next)
    })
    setSelectedDeckClass(preset.values.class || preset.label)
    setDeckFeedback(feedbackMessage === undefined ? `Kit de ${preset.label} atribuído!` : feedbackMessage)
    setActionFlash('class-kit-btn')
  }

  function applyStandardArray(): void {
    setRolledBreakdown(null)
    setActionFlash('standard-array')
    setValues((prev) => {
      const raceBonuses = getRaceAbilityBonuses(prev.species || prev.race)
      const bgBonuses = getBackgroundAbilityBonuses(prev.background)
      appliedRaceBonusesRef.current = raceBonuses
      appliedBgBonusesRef.current = bgBonuses
      const base: Record<AbilityKey, number> = {
        strength: 15,
        dexterity: 14,
        constitution: 13,
        intelligence: 12,
        wisdom: 10,
        charisma: 8,
      }
      const next = { ...prev }
      for (const k of Object.keys(base) as AbilityKey[]) {
        const total = Math.min(20, base[k] + (raceBonuses[k] ?? 0) + (bgBonuses[k] ?? 0))
        next[k] = String(total)
      }
      next.level = prev.level || '1'
      next.proficiencyBonus = prev.proficiencyBonus || '2'
      return applyDefenseFormulas(next)
    })
  }

  function rollAllAbilities(): void {
    const order: Array<[AbilityKey, string]> = [
      ['strength', 'FOR'],
      ['dexterity', 'DES'],
      ['constitution', 'CON'],
      ['intelligence', 'INT'],
      ['wisdom', 'SAB'],
      ['charisma', 'CAR'],
    ]
    const rolls = order.map(([key, abbr]) => ({ key, abbr, ...roll4d6DropLowest() }))
    setSwapSourceKey(null)
    setActionFlash('roll-all')
    setRolledBreakdown(rolls)
    setValues((prev) => {
      const raceBonuses = getRaceAbilityBonuses(prev.species || prev.race)
      const bgBonuses = getBackgroundAbilityBonuses(prev.background)
      appliedRaceBonusesRef.current = raceBonuses
      appliedBgBonusesRef.current = bgBonuses
      const next = { ...prev }
      for (const r of rolls) {
        const total = Math.min(20, r.total + (raceBonuses[r.key] ?? 0) + (bgBonuses[r.key] ?? 0))
        next[r.key] = String(total)
      }
      return applyDefenseFormulas(next)
    })
  }

  function rollSingleAbility(key: AbilityKey, abbr: string): void {
    const roll = roll4d6DropLowest()
    setSwapSourceKey(null)
    setValues((prev) => ({ ...prev, [key]: String(roll.total) }))
    setRolledBreakdown((prev) => {
      if (!prev) return [{ key, abbr, ...roll }]
      const exists = prev.some((item) => item.key === key)
      if (!exists) return [...prev, { key, abbr, ...roll }]
      return prev.map((item) => (item.key === key ? { key, abbr, ...roll } : item))
    })
  }

  function swapAbilities(keyA: AbilityKey, keyB: AbilityKey): void {
    if (keyA === keyB) {
      setSwapSourceKey(null)
      return
    }
    setValues((prev) => ({
      ...prev,
      [keyA]: prev[keyB] ?? '',
      [keyB]: prev[keyA] ?? '',
    }))
    setRolledBreakdown((prev) => {
      if (!prev) return null
      const entryA = prev.find((r) => r.key === keyA)
      const entryB = prev.find((r) => r.key === keyB)
      if (!entryA && !entryB) return prev
      return prev.map((r) => {
        if (r.key === keyA && entryB) return { ...entryB, key: keyA, abbr: r.abbr }
        if (r.key === keyB && entryA) return { ...entryA, key: keyB, abbr: r.abbr }
        return r
      })
    })
    setSwapSourceKey(null)
  }

  function distributeAbilitiesForClass(className: string): void {
    const priority = CLASS_ABILITY_PRIORITY[className]
    if (!priority) return
    const abilityKeys: AbilityKey[] = [
      'strength',
      'dexterity',
      'constitution',
      'intelligence',
      'wisdom',
      'charisma',
    ]
    const currentPool = abilityKeys
      .map((k) => Number(values[k]))
      .filter((n) => !Number.isNaN(n) && n > 0)
    const pool =
      currentPool.length === 6
        ? [...currentPool].sort((a, b) => b - a)
        : [15, 14, 13, 12, 10, 8]

    setSwapSourceKey(null)
    setActionFlash('distribute')
    setValues((prev) => {
      const next = { ...prev }
      priority.forEach((key, idx) => {
        next[key] = String(pool[idx] ?? 10)
      })
      return applyDefenseFormulas(next)
    })
  }

  const isPersonagem = template.kind === 'PERSONAGEM'
  const isCoC = template.system === 'Chamado de Cthulhu 7e'
  const speciesOrRace = values.species || values.race || 'Espécie'

  function rollCocAbilities(): void {
    const r3d6x5 = () => (Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 3) * 5
    const r2d6p6x5 = () => (Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6) + 8) * 5
    const forV = r3d6x5()
    const conV = r3d6x5()
    const tamV = r2d6p6x5()
    const desV = r3d6x5()
    const apaV = r3d6x5()
    const intV = r2d6p6x5()
    const podV = r3d6x5()
    const eduV = r2d6p6x5()
    const luckV = r3d6x5()
    const derived = calcCocDerived(forV, conV, tamV, desV, podV)
    setRolledBreakdown(null)
    setValues((prev) => ({
      ...prev,
      strength: String(forV),
      constitution: String(conV),
      size: String(tamV),
      dexterity: String(desV),
      appearance: String(apaV),
      intelligence: String(intV),
      power: String(podV),
      education: String(eduV),
      luck: String(luckV),
      hitPointsMax: String(derived.pv),
      magicPoints: String(derived.pm),
      sanity: String(derived.san),
      moveRate: String(derived.mov),
      damageBonus: derived.de,
      build: String(derived.corpo),
    }))
  }
  const charClass = values.class || 'Classe'
  const charLevel = Number(values.level) || 1
  const multiclassEntries = parseMulticlass(values.multiclass ?? '')
  const multiclassTotal = multiclassEntries.reduce((acc, e) => acc + e.nivel, 0)
  const totalLevel = charLevel + multiclassTotal
  const classSummary = [
    `${charClass}${values.subclass ? ` (${values.subclass})` : ''} ${charLevel}`,
    ...multiclassEntries.map((e) => `${e.classe}${e.subclasse ? ` (${e.subclasse})` : ''} ${e.nivel}`),
  ].join(' / ')

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      {isPersonagem && !initialName && (
        <Card className="glass animate-card-in border-primary/25">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-semibold">
              {isCoC ? (
                <>
                  <Wand2 className="h-4 w-4 text-primary" />
                  Preenchimento rápido — Investigador CoC 7e
                </>
              ) : (
                <>
                  <Layers className="h-4 w-4 text-primary" />
                  Mini Deck de Personagem (opcional)
                </>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {isCoC ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button type="button" size="sm" variant="default" onClick={rollCocAbilities}>
                  <Dices className="mr-1.5 h-3.5 w-3.5" />
                  Rolar Investigador (3d6×5 / 2d6+6×5)
                </Button>
                {COC_ARQUETIPOS.map((arq) => (
                  <Button
                    key={arq.label}
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => applyArquetipo(arq)}
                  >
                    {arq.label}
                  </Button>
                ))}
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="default"
                    className={actionFlash === 'roll-all' ? 'bg-emerald-600 text-white hover:bg-emerald-600' : undefined}
                    onClick={rollAllAbilities}
                  >
                    {actionFlash === 'roll-all' ? (
                      <>
                        <Check className="mr-1.5 h-3.5 w-3.5" />
                        Atributos rolados!
                      </>
                    ) : (
                      <>
                        <Dices className="mr-1.5 h-3.5 w-3.5" />
                        Rolar atributos (4d6)
                      </>
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className={
                      actionFlash === 'standard-array'
                        ? 'border border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : undefined
                    }
                    onClick={applyStandardArray}
                  >
                    {actionFlash === 'standard-array' ? (
                      <>
                        <Check className="mr-1.5 h-3.5 w-3.5" />
                        Array aplicado!
                      </>
                    ) : (
                      <>
                        <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                        Standard Array (15, 14, 13, 12, 10, 8)
                      </>
                    )}
                  </Button>
                </div>

                <ClassMiniDeck
                  presets={ARQUETIPOS}
                  selectedClass={selectedDeckClass}
                  onSelectClass={(cls, resolvedPreset) => {
                    setSelectedDeckClass(cls)
                    applyClassKit(resolvedPreset, null)
                  }}
                  onSelectKit={(cls, items) => {
                    if (values.class === cls) {
                      const eqString = serializeEquipmentList(items)
                      setValues((prev) => applyDefenseFormulas({ ...prev, equipment: eqString }))
                    }
                  }}
                  onApplyDeck={(preset, mode) => {
                    if (mode === 'full') {
                      applyArquetipo(preset)
                    } else {
                      applyClassKit(preset)
                    }
                  }}
                  appliedFeedback={deckFeedback}
                  disabled={disabled}
                />
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* Cabeçalho estilo Ficha D&D */}
      <Card className="glass animate-card-in overflow-hidden border-primary/30">
        <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 items-center gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-primary/15 text-xl font-bold text-primary ring-1 ring-primary/30">
              {name.trim() ? name.trim().charAt(0).toUpperCase() : <User className="h-6 w-6" />}
            </div>
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="character-name" className="text-xs uppercase tracking-wider text-muted-foreground">
                Nome do personagem
              </Label>
              <Input
                id="character-name"
                value={name}
                required
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Gandalf"
                className="h-10 text-lg font-bold"
              />
              {isPersonagem && (
                <p className="text-xs text-muted-foreground">
                  {isCoC
                    ? `${values.occupation || 'Ocupação'} · ${values.era || 'Década de 1920'}${values.age ? ` · ${values.age} anos` : ''}`
                    : `${speciesOrRace} · ${classSummary} · Nível Total ${totalLevel}`}
                </p>
              )}
            </div>
          </div>

          {isPersonagem && (
            <div className="grid grid-cols-4 gap-2 sm:w-auto">
              <div className="flex flex-col items-center rounded-xl border bg-background/60 px-3 py-2 text-center">
                <Heart className="mb-0.5 h-3.5 w-3.5 text-rose-500" />
                <span className="text-sm font-bold">{values.hitPointsMax || '—'}</span>
                <span className="text-[10px] uppercase text-muted-foreground">PV</span>
              </div>
              {isCoC ? (
                <>
                  <div className="flex flex-col items-center rounded-xl border bg-background/60 px-3 py-2 text-center">
                    <Sparkles className="mb-0.5 h-3.5 w-3.5 text-violet-500" />
                    <span className="text-sm font-bold">{values.sanity || '—'}</span>
                    <span className="text-[10px] uppercase text-muted-foreground">SAN</span>
                  </div>
                  <div className="flex flex-col items-center rounded-xl border bg-background/60 px-3 py-2 text-center">
                    <Wand2 className="mb-0.5 h-3.5 w-3.5 text-sky-500" />
                    <span className="text-sm font-bold">{values.magicPoints || '—'}</span>
                    <span className="text-[10px] uppercase text-muted-foreground">PM</span>
                  </div>
                  <div className="flex flex-col items-center rounded-xl border bg-background/60 px-3 py-2 text-center">
                    <Star className="mb-0.5 h-3.5 w-3.5 text-amber-500" />
                    <span className="text-sm font-bold">{values.luck || '—'}</span>
                    <span className="text-[10px] uppercase text-muted-foreground">Sorte</span>
                  </div>
                </>
              ) : (
                <>
                  <div className="flex flex-col items-center rounded-xl border bg-background/60 px-3 py-2 text-center">
                    <Shield className="mb-0.5 h-3.5 w-3.5 text-sky-500" />
                    <span className="text-sm font-bold">{values.armorClass || '—'}</span>
                    <span className="text-[10px] uppercase text-muted-foreground">CA</span>
                  </div>
                  <div className="flex flex-col items-center rounded-xl border bg-background/60 px-3 py-2 text-center">
                    <Footprints className="mb-0.5 h-3.5 w-3.5 text-emerald-500" />
                    <span className="text-sm font-bold">{values.speed ? `${values.speed}m` : '—'}</span>
                    <span className="text-[10px] uppercase text-muted-foreground">Desl.</span>
                  </div>
                  <div className="flex flex-col items-center rounded-xl border bg-background/60 px-3 py-2 text-center">
                    <Star className="mb-0.5 h-3.5 w-3.5 text-amber-500" />
                    <span className="text-sm font-bold">
                      {values.proficiencyBonus ? `+${values.proficiencyBonus}` : '+2'}
                    </span>
                    <span className="text-[10px] uppercase text-muted-foreground">Prof.</span>
                  </div>
                </>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {isPersonagem && !isCoC && (values.class || mesaNivel || charLevel > 1) && (() => {
        const levelInfo = getClassLevelUpInfo(values.class, charLevel)
        const spellInfo = getClassSpellProgression(values.class, charLevel, {
          intelligence: Number(values.intelligence) || 10,
          wisdom: Number(values.wisdom) || 10,
          charisma: Number(values.charisma) || 10,
        })
        return (
          <Card className="glass animate-card-in border-primary/25" data-testid="level-progression-panel">
            <CardContent className="flex flex-wrap items-center justify-between gap-3 py-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {mesaNivel && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-primary/40 bg-primary/15 px-2.5 py-0.5 font-semibold text-primary">
                    Mesa {mesaNivel.mesaName} · Nível {mesaNivel.nivel} (Mestre)
                  </span>
                )}
                <span className="rounded-full border bg-background/70 px-2.5 py-0.5 font-medium text-foreground">
                  Nível {levelInfo.level} · Prof. +{levelInfo.proficiencyBonus}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-medium ${
                    levelInfo.isAsiLevel
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                      : 'bg-background/70 text-foreground'
                  }`}
                >
                  {levelInfo.asiCount > 0
                    ? `${levelInfo.asiCount}× ASI / Talento (+${levelInfo.asiPointsTotal} pts)`
                    : `Próximo ASI: Nv ${levelInfo.nextAsiLevel}`}
                </span>
                <span className="rounded-full border bg-background/70 px-2.5 py-0.5 text-muted-foreground">
                  Subclasse: {levelInfo.subclassUnlocked ? 'Desbloqueada' : 'Nv 3'}
                </span>
                {spellInfo.casterType !== 'none' && (
                  <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2.5 py-0.5 font-medium text-violet-700 dark:text-violet-300">
                    {spellInfo.casterType === 'pact' && spellInfo.pactSlots
                      ? `Pacto: ${spellInfo.pactSlots.count}× ${spellInfo.pactSlots.circle}º (Curto)`
                      : `Espaços: ${spellInfo.slots.map((s, i) => `${i + 1}º:${s}`).join(' · ')}`}
                  </span>
                )}
              </div>
              {mesaNivel && Number(values.level) !== mesaNivel.nivel && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 px-2.5 text-xs"
                  onClick={() => {
                    setField('level', String(mesaNivel.nivel))
                    setValues((prev) =>
                      applyDefenseFormulas({
                        ...prev,
                        level: String(mesaNivel.nivel),
                        proficiencyBonus: String(Math.ceil(mesaNivel.nivel / 4) + 1),
                      }),
                    )
                  }}
                >
                  Sincronizar com Nível {mesaNivel.nivel} da Mesa
                </Button>
              )}
            </CardContent>
          </Card>
        )
      })()}

      {(template.kind === 'ITEM' || template.kind === 'MAGIA') && (
        <div className="mx-auto w-full max-w-sm">
          <ItemMagiaCard
            kind={template.kind}
            name={name.trim() || (template.kind === 'ITEM' ? 'Nome do item' : 'Nome da magia')}
            damage={values.damage || undefined}
            illustration={values.illustration || undefined}
            level={template.kind === 'MAGIA' && values.level !== '' && values.level !== undefined ? Number(values.level) : undefined}
            rarity={template.kind === 'ITEM' ? values.rarity || undefined : undefined}
            subtitle={
              template.kind === 'ITEM'
                ? [
                    values.itemType,
                    values.rarity && values.rarity !== 'Nenhum' ? values.rarity : '',
                    values.weight ? `${values.weight} lb` : '',
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Pré-visualização do Card'
                : [
                    values.level !== '' && values.level !== undefined
                      ? Number(values.level) === 0
                        ? 'Truque'
                        : `${values.level}º Círculo`
                      : '',
                    values.school,
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Pré-visualização do Card'
            }
            description={
              template.kind === 'ITEM'
                ? [values.properties, values.notes].filter(Boolean).join(' — ')
                : values.description
            }
          />
        </div>
      )}

      {/* Grid de Ficha 2 colunas no desktop */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {template.fields.sections.map((section) => {
          const isAbilities = section.key === 'abilities'
          const isDefense = section.key === 'defense'
          const colSpan =
            isAbilities
              ? 'lg:col-span-7'
              : isDefense
                ? 'lg:col-span-5'
                : 'lg:col-span-12'

          return (
            <Card key={section.key} className={`glass animate-card-in ${colSpan}`}>
              <CardHeader className="flex flex-row items-center justify-between gap-2 pb-3">
                <CardTitle className="flex items-center gap-2 text-base">
                  {isAbilities && <Swords className="h-4 w-4 text-primary" />}
                  {isDefense && <Shield className="h-4 w-4 text-sky-500" />}
                  {section.label}
                </CardTitle>
                {isAbilities && !isCoC && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      className={`h-7 px-2.5 text-xs ${
                        actionFlash === 'roll-all'
                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : ''
                      }`}
                      onClick={rollAllAbilities}
                    >
                      {actionFlash === 'roll-all' ? (
                        <>
                          <Check className="mr-1 h-3.5 w-3.5" />
                          Rolado!
                        </>
                      ) : (
                        <>
                          <Dices className="mr-1 h-3.5 w-3.5 text-primary" />
                          Rolar 4d6
                        </>
                      )}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className={`h-7 px-2 text-xs ${
                        actionFlash === 'standard-array'
                          ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                          : ''
                      }`}
                      onClick={applyStandardArray}
                    >
                      {actionFlash === 'standard-array' ? '✓ Aplicado!' : 'Array padrão'}
                    </Button>
                    {values.class && CLASS_ABILITY_PRIORITY[values.class] && (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        className={`h-7 px-2.5 text-xs ${
                          actionFlash === 'distribute'
                            ? 'border border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : ''
                        }`}
                        onClick={() => distributeAbilitiesForClass(values.class)}
                      >
                        {actionFlash === 'distribute' ? (
                          <>
                            <Check className="mr-1 h-3 w-3" />
                            Distribuído!
                          </>
                        ) : (
                          <>
                            <Sparkles className="mr-1 h-3 w-3 text-primary" />
                            Distribuir p/ {values.class}
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                )}
                {isAbilities && isCoC && (
                  <Button type="button" size="sm" variant="outline" className="h-7 px-2.5 text-xs" onClick={rollCocAbilities}>
                    <Dices className="mr-1 h-3.5 w-3.5 text-primary" />
                    Rolar CoC
                  </Button>
                )}
                {isDefense && !isCoC && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className={`h-7 px-2.5 text-xs ${
                      actionFlash === 'calc-defense'
                        ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                        : ''
                    }`}
                    onClick={recalculateDefenseFromBooks}
                  >
                    {actionFlash === 'calc-defense' ? (
                      <>
                        <Check className="mr-1 h-3.5 w-3.5" />
                        PV &amp; CA calculados!
                      </>
                    ) : (
                      <>
                        <Calculator className="mr-1 h-3.5 w-3.5 text-primary" />
                        Calcular PV &amp; CA
                      </>
                    )}
                  </Button>
                )}
              </CardHeader>
              {isDefense && !isCoC && (values.class || values.dexterity || values.equipment) && (
                <div className="mx-6 mb-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-lg border bg-background/50 px-3 py-1.5 text-[11px] text-muted-foreground">
                  {values.class && (
                    <span>
                      <strong className="text-foreground">PV:</strong>{' '}
                      {
                        calcDndHitPointsMax({
                          className: values.class,
                          level: charLevel,
                          conScore: Number(values.constitution) || 10,
                          species: values.species || values.race,
                          originFeat: values.originFeat,
                        }).formula
                      }
                    </span>
                  )}
                  <span>
                    <strong className="text-foreground">CA:</strong>{' '}
                    {
                      calcDndArmorClass({
                        className: values.class,
                        subclass: values.subclass,
                        dexScore: Number(values.dexterity) || 10,
                        conScore: Number(values.constitution) || 10,
                        wisScore: Number(values.wisdom) || 10,
                        equipment: values.equipment,
                      }).formula
                    }
                  </span>
                </div>
              )}
              {isAbilities && rolledBreakdown && (
                <div className="mx-6 mb-3 flex flex-wrap items-center gap-1.5 rounded-lg border bg-background/50 px-3 py-2 text-[11px] text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    4d6 (drop menor) · Total {rolledBreakdown.reduce((acc, r) => acc + r.total, 0)}:
                  </span>
                  {rolledBreakdown.map((r) => (
                    <span key={r.abbr} className="inline-flex items-center gap-1 rounded bg-primary/10 px-1.5 py-0.5 tabular-nums text-foreground">
                      <span>{r.abbr}</span>
                      <strong>{r.total}</strong>
                      <span className="text-[10px] text-muted-foreground">
                        [
                        {r.dice.map((d, dIdx) => (
                          <span key={dIdx}>
                            {dIdx > 0 ? ',' : ''}
                            <span className={dIdx === r.droppedIndex ? 'line-through opacity-45' : ''}>{d}</span>
                          </span>
                        ))}
                        ]
                      </span>
                    </span>
                  ))}
                </div>
              )}
              <CardContent
                className={
                  isAbilities
                    ? 'grid grid-cols-2 gap-3 sm:grid-cols-3'
                    : 'grid grid-cols-1 gap-3.5 sm:grid-cols-2'
                }
              >
                {section.fields.map((field) => {
                  const ability = ABILITY_META[field.key]
                  const mod = isCoC
                    ? formatCocThresholds(values[field.key] ?? '')
                    : ABILITY_KEYS.has(field.key)
                      ? formatMod(values[field.key] ?? '')
                      : null

                  if (isAbilities && ability) {
                    const abilityKey = field.key as AbilityKey
                    const isSwapSource = swapSourceKey === abilityKey
                    const isSwapTarget = Boolean(swapSourceKey) && swapSourceKey !== abilityKey
                    const activeRaceName = values.species || values.race
                    const raceBonusVal = !isCoC ? (getRaceAbilityBonuses(activeRaceName)[abilityKey] ?? 0) : 0
                    const bgBonusVal = !isCoC ? (getBackgroundAbilityBonuses(values.background)[abilityKey] ?? 0) : 0
                    return (
                      <div
                        key={field.key}
                        className={`flex flex-col items-center justify-between gap-2 rounded-2xl border p-3 text-center shadow-xs transition-colors ${
                          isSwapSource
                            ? 'border-primary bg-primary/10 ring-2 ring-primary/60'
                            : isSwapTarget
                              ? 'border-primary/50 bg-background/80 hover:border-primary'
                              : 'bg-background/60 hover:border-primary/40'
                        }`}
                      >
                        <span className={`text-[10px] font-bold tracking-widest ${ability.color}`}>
                          {ability.abbr}
                        </span>
                        <Label
                          htmlFor={`field-${field.key}`}
                          className="text-xs font-medium text-muted-foreground"
                        >
                          {field.label}
                          {field.required && <span className="text-destructive"> *</span>}
                        </Label>
                        {(raceBonusVal > 0 || bgBonusVal > 0) && (
                          <div className="flex flex-wrap items-center justify-center gap-1">
                            {raceBonusVal > 0 && (
                              <span className="rounded-full bg-primary/15 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
                                +{raceBonusVal} {activeRaceName}
                              </span>
                            )}
                            {bgBonusVal > 0 && (
                              <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700 dark:text-amber-300">
                                +{bgBonusVal} {values.background}
                              </span>
                            )}
                          </div>
                        )}
                        <div
                          className={`flex h-12 items-center justify-center rounded-full border-2 border-primary/30 bg-primary/10 font-extrabold text-primary ${
                            isCoC ? 'min-w-[4.5rem] px-2 text-xs' : 'w-12 text-lg'
                          }`}
                        >
                          {mod ?? '—'}
                        </div>
                        <div className="w-full max-w-[132px]">
                          <FieldInput
                            field={field}
                            value={values[field.key] ?? ''}
                            onChange={(v) => setField(field.key, v)}
                            maxOverride={isPersonagem && !isCoC ? 20 : undefined}
                          />
                        </div>
                        {!isCoC && (
                          <div className="flex w-full items-center justify-center gap-1 pt-0.5">
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              aria-label={`Rolar 4d6 para ${field.label}`}
                              className="h-6 px-1.5 text-[11px] text-muted-foreground hover:text-primary"
                              onClick={() => rollSingleAbility(abilityKey, ability.abbr)}
                            >
                              <Dices className="mr-1 h-3 w-3" aria-hidden="true" />
                              Rolar
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant={isSwapSource ? 'default' : isSwapTarget ? 'secondary' : 'ghost'}
                              aria-label={
                                isSwapTarget
                                  ? `Trocar ${field.label} com atributo selecionado`
                                  : `Trocar ${field.label} com outro atributo`
                              }
                              className="h-6 px-1.5 text-[11px]"
                              onClick={() => {
                                if (!swapSourceKey) {
                                  setSwapSourceKey(abilityKey)
                                } else {
                                  swapAbilities(swapSourceKey, abilityKey)
                                }
                              }}
                            >
                              <ArrowLeftRight className="mr-1 h-3 w-3" aria-hidden="true" />
                              {isSwapSource ? 'Cancelar' : isSwapTarget ? 'Colocar aqui' : 'Trocar'}
                            </Button>
                          </div>
                        )}
                      </div>
                    )
                  }

                  if (field.key === 'multiclass') {
                    const entries = parseMulticlass(values.multiclass ?? '')
                    return (
                      <div key={field.key} className="flex flex-col gap-2 sm:col-span-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="field-multiclass" className="text-xs font-medium text-muted-foreground">
                            {field.label}
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="h-7 px-2 text-xs"
                            onClick={() => {
                              const next = [
                                ...entries,
                                { classe: 'Ladino', subclasse: '', nivel: 1 },
                              ]
                              setField('multiclass', serializeMulticlass(next))
                            }}
                          >
                            <Plus className="mr-1 h-3 w-3" />
                            Adicionar multiclasse
                          </Button>
                        </div>
                        <input id="field-multiclass" type="hidden" value={values.multiclass ?? ''} />
                        {entries.length === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            Nenhuma classe adicional. Clique em &quot;Adicionar multiclasse&quot; se desejar.
                          </p>
                        ) : (
                          <div className="flex flex-col gap-2">
                            {entries.map((entry, idx) => (
                              <div
                                key={idx}
                                className="flex flex-wrap items-center gap-2 rounded-lg border bg-background/60 p-2"
                              >
                                <select
                                  aria-label={`Multiclasse ${idx + 1} classe`}
                                  className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                                  value={entry.classe}
                                  onChange={(e) => {
                                    const nextClass = e.target.value
                                    const next = entries.map((item, i) =>
                                      i === idx ? { ...item, classe: nextClass, subclasse: '' } : item,
                                    )
                                    setField('multiclass', serializeMulticlass(next))
                                  }}
                                >
                                  {MULTICLASS_OPTIONS.map((c) => (
                                    <option key={c} value={c}>
                                      {c}
                                    </option>
                                  ))}
                                </select>
                                {(() => {
                                  const subOptions = SUBCLASSES_2024[entry.classe] ?? []
                                  const isLegacySub = Boolean(entry.subclasse) && !subOptions.includes(entry.subclasse)
                                  return (
                                    <div className="flex min-w-[150px] flex-1 items-center gap-1">
                                      <select
                                        aria-label={`Multiclasse ${idx + 1} subclasse`}
                                        className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs text-foreground"
                                        value={entry.subclasse}
                                        onChange={(e) => {
                                          const next = entries.map((item, i) =>
                                            i === idx ? { ...item, subclasse: e.target.value } : item,
                                          )
                                          setField('multiclass', serializeMulticlass(next))
                                        }}
                                      >
                                        <option value="">Subclasse (opcional)</option>
                                        {subOptions.map((sub) => (
                                          <option key={sub} value={sub}>
                                            {sub}
                                          </option>
                                        ))}
                                        {isLegacySub && (
                                          <option value={entry.subclasse}>{entry.subclasse} (legado)</option>
                                        )}
                                      </select>
                                      {entry.subclasse && (
                                        <Button
                                          type="button"
                                          size="icon"
                                          variant="ghost"
                                          className="h-8 w-8 shrink-0"
                                          aria-label={`Ver detalhes de ${entry.subclasse}`}
                                          onClick={() =>
                                            setSubclassDialog({
                                              classe: entry.classe,
                                              selected: entry.subclasse,
                                              onSelect: (sub) => {
                                                const next = entries.map((item, i) =>
                                                  i === idx ? { ...item, subclasse: sub } : item,
                                                )
                                                setField('multiclass', serializeMulticlass(next))
                                              },
                                            })
                                          }
                                        >
                                          <Info className="h-3.5 w-3.5 text-primary" />
                                        </Button>
                                      )}
                                    </div>
                                  )
                                })()}
                                <Input
                                  aria-label={`Multiclasse ${idx + 1} nível`}
                                  type="number"
                                  min={1}
                                  max={19}
                                  className="h-8 w-16 text-xs"
                                  value={entry.nivel}
                                  onChange={(e) => {
                                    const next = entries.map((item, i) =>
                                      i === idx
                                        ? { ...item, nivel: Math.max(1, Number(e.target.value) || 1) }
                                        : item,
                                    )
                                    setField('multiclass', serializeMulticlass(next))
                                  }}
                                />
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  aria-label={`Remover multiclasse ${idx + 1}`}
                                  className="h-8 px-2 text-destructive"
                                  onClick={() => {
                                    const next = entries.filter((_, i) => i !== idx)
                                    setField('multiclass', serializeMulticlass(next))
                                  }}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  }

                  if (field.key === 'class') {
                    const classOptions =
                      field.options && field.options.length > 0
                        ? field.options
                        : Object.keys(CLASSES_DETALHES)
                    const currentVal = values.class ?? ''
                    const isLegacy = Boolean(currentVal) && !classOptions.includes(currentVal)
                    const classDetails = currentVal ? CLASSES_DETALHES[currentVal] : undefined
                    const matchingPreset = currentVal
                      ? ARQUETIPOS.find((a) => (a.values.class || a.label) === currentVal)
                      : undefined
                    const subCount = currentVal ? (SUBCLASSES_2024[currentVal]?.length ?? 0) : 0

                    return (
                      <div key={field.key} className="flex flex-col gap-2 sm:col-span-2">
                        <div className="flex items-center justify-between gap-2">
                          <Label htmlFor="field-class" className="text-xs font-medium text-muted-foreground">
                            {field.label}
                            {field.required && <span className="text-destructive"> *</span>}
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-pressed={showClassCards}
                            aria-label={showClassCards ? 'Ocultar cards de classe' : 'Escolher classe por cards'}
                            className="h-6 px-2 text-xs text-primary"
                            onClick={() => setShowClassCards((prev) => !prev)}
                          >
                            <Layers className="mr-1 h-3.5 w-3.5" />
                            {showClassCards ? 'Usar apenas lista' : 'Escolher por cards'}
                          </Button>
                        </div>

                        {showClassCards && (
                          <div
                            className="grid grid-cols-1 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]"
                            role="group"
                            aria-label="Escolher classe por card"
                          >
                            {classOptions.map((opt) => {
                              const det = CLASSES_DETALHES[opt]
                              if (!det) return null
                              const isSelected = currentVal === opt
                              const optSubCount = SUBCLASSES_2024[opt]?.length ?? 0
                              const selectClassByCard = () => {
                                if (disabled) return
                                const preset = ARQUETIPOS.find((a) => (a.values.class || a.label) === opt)
                                if (preset) {
                                  applyClassKit(preset)
                                } else {
                                  setField('class', opt)
                                }
                              }
                              return (
                                <ItemMagiaCard
                                  key={opt}
                                  compact
                                  selected={isSelected}
                                  kind="ITEM"
                                  name={det.nome}
                                  illustration={det.ilustracao}
                                  damage={det.dadoVida}
                                  badgeLabel="Dado Vida"
                                  subtitle={`${det.atributoPrincipal} · ${optSubCount} subclasses`}
                                  description={det.resumo}
                                  onCardClick={selectClassByCard}
                                  footer={
                                    <Button
                                      type="button"
                                      size="sm"
                                      disabled={disabled}
                                      variant={isSelected ? 'default' : 'outline'}
                                      className="ml-auto h-7 px-2.5 text-xs"
                                      onClick={selectClassByCard}
                                    >
                                      {isSelected ? (
                                        <>
                                          <Check className="mr-1 h-3.5 w-3.5" />
                                          Selecionada
                                        </>
                                      ) : (
                                        'Escolher classe'
                                      )}
                                    </Button>
                                  }
                                />
                              )
                            })}
                          </div>
                        )}

                        <select
                          id="field-class"
                          required={field.required}
                          disabled={disabled}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground"
                          value={currentVal}
                          onChange={(e) => setField('class', e.target.value)}
                        >
                          <option value="">Selecione a classe...</option>
                          {classOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                          {isLegacy && <option value={currentVal}>{currentVal} (legado)</option>}
                        </select>

                        {classDetails && (
                          <div
                            className="flex flex-col gap-2.5 rounded-xl border border-primary/25 bg-primary/5 p-3"
                            data-testid="class-visual-feedback"
                          >
                            <ItemMagiaCard
                              compact
                              selected
                              kind="ITEM"
                              name={classDetails.nome}
                              illustration={classDetails.ilustracao}
                              damage={classDetails.dadoVida}
                              badgeLabel="Dado Vida"
                              subtitle={`${classDetails.atributoPrincipal} · ${subCount} subclasses`}
                              description={classDetails.resumo}
                              badges={
                                <>
                                  <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-secondary-foreground">
                                    Salvaguardas: {classDetails.salvaguardas}
                                  </span>
                                  <span className="rounded border bg-background/70 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                    Armaduras: {classDetails.armaduras}
                                  </span>
                                  <span className="rounded border bg-background/70 px-1.5 py-0.5 text-[10px] text-muted-foreground">
                                    Armas: {classDetails.armas}
                                  </span>
                                </>
                              }
                              footer={
                                matchingPreset ? (
                                  <div className="flex w-full flex-wrap items-center justify-between gap-2">
                                    <span className="text-[11px] text-muted-foreground">
                                      Kit inicial: {matchingPreset.values.subclass}
                                      {matchingPreset.values.equipment ? ' · Equipamentos' : ''}
                                      {matchingPreset.values.spells ? ' · Magias' : ''}
                                    </span>
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="outline"
                                      className={`h-7 px-2.5 text-xs ${
                                        actionFlash === 'class-kit-btn'
                                          ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                                          : ''
                                      }`}
                                      disabled={disabled}
                                      onClick={() => applyClassKit(matchingPreset)}
                                    >
                                      {actionFlash === 'class-kit-btn' ? (
                                        <>
                                          <Check className="mr-1 h-3.5 w-3.5" />
                                          Kit atribuído!
                                        </>
                                      ) : (
                                        <>
                                          <Layers className="mr-1 h-3.5 w-3.5" />
                                          Atribuir kit inicial de {classDetails.nome}
                                        </>
                                      )}
                                    </Button>
                                  </div>
                                ) : undefined
                              }
                            />

                            {classDetails.habilidades.length > 0 && (
                              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                {classDetails.habilidades.map((hab) => {
                                  const unlocked = charLevel >= hab.nivel
                                  return (
                                    <div
                                      key={`${hab.nivel}-${hab.nome}`}
                                      className={`rounded-md border px-2.5 py-1.5 text-xs ${
                                        unlocked
                                          ? 'border-primary/30 bg-background/90'
                                          : 'border-border/60 bg-background/50 opacity-75'
                                      }`}
                                    >
                                      <span className="font-semibold text-primary">Nv {hab.nivel}</span>{' '}
                                      <span className="font-medium text-foreground">{hab.nome}:</span>{' '}
                                      <span className="text-muted-foreground">{hab.descricao}</span>
                                    </div>
                                  )
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  }

                  if (field.key === 'race' || field.key === 'species') {
                    const raceOptions = field.options && field.options.length > 0 ? field.options : [...RACAS_5E_LISTA]
                    const currentVal = values[field.key] ?? ''
                    const isLegacy = Boolean(currentVal) && !raceOptions.includes(currentVal)
                    const raceInfo = RACAS_DETALHES[currentVal]
                    return (
                      <div key={field.key} className="flex flex-col gap-2 sm:col-span-2">
                        <div className="flex items-center justify-between gap-2">
                          <Label htmlFor={`field-${field.key}`} className="text-xs font-medium text-muted-foreground">
                            {field.label}
                            {field.required && <span className="text-destructive"> *</span>}
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-pressed={showSpeciesCards}
                            aria-label={
                              showSpeciesCards
                                ? `Ocultar cards de ${field.label.toLowerCase()}`
                                : `Escolher ${field.label.toLowerCase()} por cards`
                            }
                            className="h-6 px-2 text-xs text-primary"
                            onClick={() => setShowSpeciesCards((prev) => !prev)}
                          >
                            <Layers className="mr-1 h-3.5 w-3.5" />
                            {showSpeciesCards ? 'Usar apenas lista' : 'Escolher por cards'}
                          </Button>
                        </div>
                        {showSpeciesCards && (
                          <div
                            className="grid grid-cols-1 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]"
                            role="group"
                            aria-label={`Escolher ${field.label.toLowerCase()} por card`}
                          >
                            {raceOptions.map((opt) => {
                              const info = RACAS_DETALHES[opt]
                              if (!info) return null
                              const isSelected = currentVal === opt
                              const bonusText = formatBonusSummary(info.bonusAtributos)
                              return (
                                <ItemMagiaCard
                                  key={opt}
                                  compact
                                  selected={isSelected}
                                  kind="ITEM"
                                  name={info.nome}
                                  illustration={RACE_ILLUSTRATION_MAP[opt] ?? 'espada'}
                                  damage={info.deslocamento}
                                  badgeLabel="Desl."
                                  subtitle={bonusText ? `${info.tamanho} · ${bonusText}` : info.tamanho}
                                  description={info.resumo}
                                  onCardClick={() => !disabled && setField(field.key, opt)}
                                  footer={
                                    <Button
                                      type="button"
                                      size="sm"
                                      disabled={disabled}
                                      variant={isSelected ? 'default' : 'outline'}
                                      className="ml-auto h-7 px-2.5 text-xs"
                                      onClick={() => setField(field.key, opt)}
                                    >
                                      {isSelected ? (
                                        <>
                                          <Check className="mr-1 h-3.5 w-3.5" />
                                          Selecionada
                                        </>
                                      ) : (
                                        'Escolher'
                                      )}
                                    </Button>
                                  }
                                />
                              )
                            })}
                          </div>
                        )}
                        <select
                          id={`field-${field.key}`}
                          required={field.required}
                          disabled={disabled}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground"
                          value={currentVal}
                          onChange={(e) => setField(field.key, e.target.value)}
                        >
                          <option value="">Selecione {field.label.toLowerCase()}...</option>
                          {raceOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                          {isLegacy && <option value={currentVal}>{currentVal} (legado)</option>}
                        </select>
                        {raceInfo && (
                          <ItemMagiaCard
                            compact
                            selected
                            kind="ITEM"
                            name={raceInfo.nome}
                            illustration={RACE_ILLUSTRATION_MAP[raceInfo.nome] ?? 'espada'}
                            damage={raceInfo.deslocamento}
                            badgeLabel="Desl."
                            subtitle={raceInfo.tamanho}
                            description={raceInfo.resumo}
                            badges={
                              <>
                                {raceInfo.tracos.map((traco) => (
                                  <span
                                    key={traco}
                                    className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-secondary-foreground"
                                  >
                                    {traco}
                                  </span>
                                ))}
                              </>
                            }
                          />
                        )}
                      </div>
                    )
                  }

                  if (field.key === 'background') {
                    const bgOptions = field.options && field.options.length > 0 ? field.options : Object.keys(ANTECEDENTES_2024_DETALHES)
                    const currentVal = values.background ?? ''
                    const isLegacy = Boolean(currentVal) && !bgOptions.includes(currentVal)
                    const bgInfo = ANTECEDENTES_2024_DETALHES[currentVal]
                    return (
                      <div key={field.key} className="flex flex-col gap-2 sm:col-span-2">
                        <div className="flex items-center justify-between gap-2">
                          <Label htmlFor="field-background" className="text-xs font-medium text-muted-foreground">
                            {field.label}
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-pressed={showBackgroundCards}
                            aria-label={showBackgroundCards ? 'Ocultar cards de antecedente' : 'Escolher antecedente por cards'}
                            className="h-6 px-2 text-xs text-primary"
                            onClick={() => setShowBackgroundCards((prev) => !prev)}
                          >
                            <Layers className="mr-1 h-3.5 w-3.5" />
                            {showBackgroundCards ? 'Usar apenas lista' : 'Escolher por cards'}
                          </Button>
                        </div>
                        {showBackgroundCards && (
                          <div
                            className="grid grid-cols-1 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]"
                            role="group"
                            aria-label="Escolher antecedente por card"
                          >
                            {bgOptions.map((opt) => {
                              const info = ANTECEDENTES_2024_DETALHES[opt]
                              if (!info) return null
                              const isSelected = currentVal === opt
                              return (
                                <ItemMagiaCard
                                  key={opt}
                                  compact
                                  selected={isSelected}
                                  kind="ITEM"
                                  name={info.nome}
                                  illustration={BG_ILLUSTRATION_MAP[opt] ?? 'pergaminho'}
                                  damage={info.talentoOrigem}
                                  badgeLabel="Talento"
                                  subtitle={info.atributos.join(' · ')}
                                  description={`Perícias: ${info.pericias.join(', ')} · ${info.ferramenta}`}
                                  onCardClick={() => !disabled && setField('background', opt)}
                                  footer={
                                    <Button
                                      type="button"
                                      size="sm"
                                      disabled={disabled}
                                      variant={isSelected ? 'default' : 'outline'}
                                      className="ml-auto h-7 px-2.5 text-xs"
                                      onClick={() => setField('background', opt)}
                                    >
                                      {isSelected ? (
                                        <>
                                          <Check className="mr-1 h-3.5 w-3.5" />
                                          Selecionada
                                        </>
                                      ) : (
                                        'Escolher'
                                      )}
                                    </Button>
                                  }
                                />
                              )
                            })}
                          </div>
                        )}
                        <select
                          id="field-background"
                          disabled={disabled}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground"
                          value={currentVal}
                          onChange={(e) => setField('background', e.target.value)}
                        >
                          <option value="">Selecione o antecedente...</option>
                          {bgOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                          {isLegacy && <option value={currentVal}>{currentVal} (legado)</option>}
                        </select>
                        {bgInfo && (
                          <ItemMagiaCard
                            compact
                            selected
                            kind="ITEM"
                            name={bgInfo.nome}
                            illustration={BG_ILLUSTRATION_MAP[bgInfo.nome] ?? 'pergaminho'}
                            damage={bgInfo.talentoOrigem}
                            badgeLabel="Talento"
                            subtitle={`Atributos: ${bgInfo.atributos.join(', ')}`}
                            description={`Perícias: ${bgInfo.pericias.join(', ')} · ${bgInfo.ferramenta}`}
                            badges={
                              <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-secondary-foreground">
                                Talento do livro: {bgInfo.talentoOrigem}
                              </span>
                            }
                          />
                        )}
                      </div>
                    )
                  }

                  if (field.key === 'originFeat') {
                    const featOptions =
                      field.options && field.options.length > 0 ? field.options : [...TALENTOS_ORIGEM_2024_LISTA]
                    const selectedBg = values.background ?? ''
                    const bgInfo = selectedBg ? ANTECEDENTES_2024_DETALHES[selectedBg] : undefined
                    const isHumano = (values.species || values.race) === 'Humano'
                    const currentVal = bgInfo && !isHumano ? bgInfo.talentoOrigem : (values.originFeat ?? '')
                    const isLegacy = Boolean(currentVal) && !featOptions.includes(currentVal)
                    const featDetails = currentVal ? TALENTOS_ORIGEM_DETALHES[currentVal] : undefined
                    const lockedByBackground = Boolean(bgInfo) && !isHumano

                    const canPickOriginFeat = !lockedByBackground && (Boolean(bgInfo) || isHumano)

                    return (
                      <div key={field.key} className="flex flex-col gap-2 sm:col-span-2">
                        <div className="flex items-center justify-between gap-2">
                          <Label htmlFor="field-originFeat" className="text-xs font-medium text-muted-foreground">
                            {field.label}
                          </Label>
                          {canPickOriginFeat && (
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              aria-pressed={showOriginFeatCards}
                              aria-label={
                                showOriginFeatCards
                                  ? 'Ocultar cards de talento de origem'
                                  : 'Escolher talento de origem por cards'
                              }
                              className="h-6 px-2 text-xs text-primary"
                              onClick={() => setShowOriginFeatCards((prev) => !prev)}
                            >
                              <Layers className="mr-1 h-3.5 w-3.5" />
                              {showOriginFeatCards ? 'Usar apenas lista' : 'Escolher por cards'}
                            </Button>
                          )}
                        </div>
                        {showOriginFeatCards && canPickOriginFeat && (
                          <div
                            className="grid grid-cols-1 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]"
                            role="group"
                            aria-label="Escolher talento de origem por card"
                          >
                            {featOptions.map((opt) => {
                              const info = TALENTOS_ORIGEM_DETALHES[opt]
                              if (!info) return null
                              const isSelected = currentVal === opt
                              return (
                                <ItemMagiaCard
                                  key={opt}
                                  compact
                                  selected={isSelected}
                                  kind="ITEM"
                                  name={info.nome}
                                  illustration="anel"
                                  damage={info.repetivel ? 'Repetível' : 'Origem'}
                                  badgeLabel="Talento"
                                  subtitle="Talento de Origem · PHB 2024"
                                  description={info.resumo}
                                  onCardClick={() => !disabled && setField('originFeat', opt)}
                                  footer={
                                    <Button
                                      type="button"
                                      size="sm"
                                      disabled={disabled}
                                      variant={isSelected ? 'default' : 'outline'}
                                      className="ml-auto h-7 px-2.5 text-xs"
                                      onClick={() => setField('originFeat', opt)}
                                    >
                                      {isSelected ? (
                                        <>
                                          <Check className="mr-1 h-3.5 w-3.5" />
                                          Selecionada
                                        </>
                                      ) : (
                                        'Escolher'
                                      )}
                                    </Button>
                                  }
                                />
                              )
                            })}
                          </div>
                        )}
                        <select
                          id="field-originFeat"
                          disabled={disabled || (!bgInfo && !isHumano) || lockedByBackground}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-75"
                          value={currentVal}
                          onChange={(e) => setField('originFeat', e.target.value)}
                        >
                          <option value="">
                            {bgInfo || isHumano
                              ? 'Escolha o talento de origem...'
                              : 'Escolha a Origem / Antecedente primeiro...'}
                          </option>
                          {featOptions.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                          {isLegacy && <option value={currentVal}>{currentVal} (legado)</option>}
                        </select>
                        {lockedByBackground && bgInfo && (
                          <p className="text-[11px] text-muted-foreground">
                            Definido automaticamente pelo antecedente <strong>{bgInfo.nome}</strong> conforme o Livro do Jogador 2024.
                          </p>
                        )}
                        {isHumano && bgInfo && (
                          <p className="text-[11px] text-primary">
                            Humano (Versátil): além de <strong>{bgInfo.talentoOrigem}</strong> ({bgInfo.nome}), você pode escolher um Talento de Origem adicional.
                          </p>
                        )}
                        {featDetails && (
                          <div className="flex flex-col gap-2">
                            <ItemMagiaCard
                              compact
                              selected
                              kind="ITEM"
                              name={featDetails.nome}
                              illustration="anel"
                              damage={featDetails.repetivel ? 'Repetível' : 'Origem'}
                              badgeLabel="Talento"
                              subtitle="Talento de Origem · PHB 2024"
                              description={featDetails.resumo}
                              badges={
                                <>
                                  {featDetails.beneficios.map((b) => (
                                    <span
                                      key={b.titulo}
                                      className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-secondary-foreground"
                                    >
                                      {b.titulo}
                                    </span>
                                  ))}
                                </>
                              }
                            />
                            <div className="flex flex-col gap-1 rounded-lg border border-primary/20 bg-primary/5 px-2.5 py-2 text-[11px] text-muted-foreground">
                              {featDetails.beneficios.map((b) => (
                                <div key={b.titulo}>
                                  <span className="font-medium text-foreground">{b.titulo}:</span> {b.descricao}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  }

                  if (field.key === 'subclass') {
                    const selectedClass = values.class ?? ''
                    const options = selectedClass ? (SUBCLASSES_2024[selectedClass] ?? []) : []
                    const currentVal = values.subclass ?? ''
                    const isLegacy = Boolean(currentVal) && !options.includes(currentVal)
                    const details = currentVal ? SUBCLASSES_DETALHES[currentVal] : undefined
                    const classArt = CLASSES_DETALHES[selectedClass || details?.classe || '']?.ilustracao ?? 'arcano'
                    return (
                      <div key={field.key} className="flex flex-col gap-2 sm:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Label htmlFor="field-subclass" className="text-xs font-medium text-muted-foreground">
                            {field.label}
                          </Label>
                          {selectedClass && options.length > 0 && (
                            <div className="flex items-center gap-1">
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                aria-pressed={showSubclassCards}
                                aria-label={showSubclassCards ? 'Ocultar cards de subclasse' : 'Escolher subclasse por cards'}
                                className="h-6 px-2 text-xs text-primary"
                                onClick={() => setShowSubclassCards((prev) => !prev)}
                              >
                                <Layers className="mr-1 h-3.5 w-3.5" />
                                {showSubclassCards ? 'Usar apenas lista' : 'Escolher por cards'}
                              </Button>
                              <Button
                                type="button"
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-xs text-primary"
                                onClick={() =>
                                  setSubclassDialog({
                                    classe: selectedClass,
                                    selected: currentVal,
                                    onSelect: (sub) => setField('subclass', sub),
                                  })
                                }
                              >
                                <BookOpen className="mr-1 h-3.5 w-3.5" />
                                Comparar subclasses ({options.length})
                              </Button>
                            </div>
                          )}
                        </div>
                        {showSubclassCards && selectedClass && options.length > 0 && (
                          <div
                            className="grid grid-cols-1 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]"
                            role="group"
                            aria-label={`Escolher subclasse de ${selectedClass} por card`}
                          >
                            {options.map((sub) => {
                              const subInfo = SUBCLASSES_DETALHES[sub]
                              if (!subInfo) return null
                              const isSelected = currentVal === sub
                              return (
                                <ItemMagiaCard
                                  key={sub}
                                  compact
                                  selected={isSelected}
                                  kind="MAGIA"
                                  name={subInfo.nome}
                                  illustration={classArt}
                                  damage={`Nv ${subInfo.nivelDesbloqueio}+`}
                                  badgeLabel="Desbloqueio"
                                  subtitle={`${subInfo.classe} · ${subInfo.papel}`}
                                  description={subInfo.resumo}
                                  onCardClick={() => !disabled && setField('subclass', sub)}
                                  footer={
                                    <Button
                                      type="button"
                                      size="sm"
                                      disabled={disabled}
                                      variant={isSelected ? 'default' : 'outline'}
                                      className="ml-auto h-7 px-2.5 text-xs"
                                      onClick={() => setField('subclass', sub)}
                                    >
                                      {isSelected ? (
                                        <>
                                          <Check className="mr-1 h-3.5 w-3.5" />
                                          Selecionada
                                        </>
                                      ) : (
                                        'Escolher'
                                      )}
                                    </Button>
                                  }
                                />
                              )
                            })}
                          </div>
                        )}
                        <select
                          id="field-subclass"
                          disabled={disabled || !selectedClass}
                          className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground disabled:cursor-not-allowed disabled:opacity-60"
                          value={currentVal}
                          onChange={(e) => setField('subclass', e.target.value)}
                        >
                          <option value="">
                            {selectedClass
                              ? `Escolha uma subclasse de ${selectedClass}...`
                              : 'Escolha uma classe primeiro...'}
                          </option>
                          {options.map((sub) => (
                            <option key={sub} value={sub}>
                              {sub}
                            </option>
                          ))}
                          {isLegacy && <option value={currentVal}>{currentVal} (legado)</option>}
                        </select>
                        {!selectedClass && (
                          <p className="text-[11px] text-muted-foreground">
                            Selecione a classe acima para visualizar e escolher a subclasse.
                          </p>
                        )}
                        {details && (
                          <div className="flex flex-col gap-2.5 rounded-xl border border-primary/25 bg-primary/5 p-3 text-xs">
                            <ItemMagiaCard
                              compact
                              selected
                              kind="MAGIA"
                              name={details.nome}
                              illustration={classArt}
                              damage={`Nv ${details.nivelDesbloqueio}+`}
                              badgeLabel="Desbloqueio"
                              subtitle={`${details.classe} · ${details.papel}`}
                              description={details.resumo}
                              footer={
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="link"
                                  className="ml-auto h-auto p-0 text-xs"
                                  onClick={() =>
                                    setSubclassDialog({
                                      classe: selectedClass || details.classe,
                                      selected: currentVal,
                                      onSelect: (sub) => setField('subclass', sub),
                                    })
                                  }
                                >
                                  Ver detalhes completos
                                </Button>
                              }
                            />
                            {charLevel < details.nivelDesbloqueio && (
                              <p className="text-[11px] font-medium text-amber-600 dark:text-amber-400">
                                Desbloqueia no nível {details.nivelDesbloqueio} — você já pode deixar planejada na ficha.
                              </p>
                            )}
                            {details.habilidades.length > 0 && (
                              <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                                {details.habilidades.map((hab) => (
                                  <div key={`${hab.nivel}-${hab.nome}`} className="rounded-md border bg-background/70 px-2 py-1.5">
                                    <span className="font-semibold text-primary">Nv {hab.nivel}</span>{' '}
                                    <span className="font-medium text-foreground">{hab.nome}:</span>{' '}
                                    <span className="text-muted-foreground">{hab.descricao}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  }

                  if (field.key === 'spells') {
                    const spellList = parseEquipmentList(values.spells ?? '')
                    const addSpell = (spellName: string) => {
                      const clean = spellName.trim()
                      if (!clean) return
                      setField('spells', serializeEquipmentList([...spellList, clean]))
                      setLastAddedFeedback(`Magia "${clean}" adicionada!`)
                      setActionFlash('add-spell')
                    }
                    const sq = spellSearch.trim().toLowerCase()
                    const filteredSpells = sq
                      ? MAGIAS_PRESETS.filter(
                          (m) =>
                            m.nome.toLowerCase().includes(sq) ||
                            m.escola.toLowerCase().includes(sq) ||
                            (m.classes ?? '').toLowerCase().includes(sq),
                        )
                      : MAGIAS_PRESETS

                    const spellProg = getClassSpellProgression(values.class, charLevel, {
                      intelligence: Number(values.intelligence) || 10,
                      wisdom: Number(values.wisdom) || 10,
                      charisma: Number(values.charisma) || 10,
                    })

                    return (
                      <div key={field.key} className="flex flex-col gap-2 sm:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Label htmlFor="field-spells" className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                            <Sparkles className="h-3.5 w-3.5 text-violet-500" />
                            {field.label} ({spellList.length})
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            aria-pressed={showSpellCatalogCards}
                            aria-label={showSpellCatalogCards ? 'Ocultar cards de magias do compêndio' : 'Escolher magias por cards'}
                            className="h-6 px-2 text-xs text-primary"
                            onClick={() => setShowSpellCatalogCards((prev) => !prev)}
                          >
                            <Layers className="mr-1 h-3.5 w-3.5" />
                            {showSpellCatalogCards ? 'Ocultar cards do compêndio' : 'Escolher por cards'}
                          </Button>
                        </div>

                        {spellProg.casterType !== 'none' && (
                          <div
                            className="flex flex-wrap items-center gap-1.5 rounded-xl border border-violet-500/25 bg-violet-500/5 px-3 py-2 text-xs"
                            data-testid="class-spell-slots"
                          >
                            <span className="font-semibold text-foreground">
                              Espaços ({values.class} Nv {charLevel}):
                            </span>
                            {spellProg.casterType === 'pact' && spellProg.pactSlots ? (
                              <span className="rounded-md border border-violet-500/30 bg-background/80 px-2 py-0.5 font-medium text-foreground">
                                {spellProg.pactSlots.count} espaços de {spellProg.pactSlots.circle}º Círculo (Descanso Curto)
                              </span>
                            ) : (
                              spellProg.slots.map((count, idx) => (
                                <span
                                  key={idx}
                                  className="rounded-md border border-violet-500/30 bg-background/80 px-2 py-0.5 font-medium tabular-nums text-foreground"
                                >
                                  {idx + 1}º: <strong>{count}</strong>
                                </span>
                              ))
                            )}
                            {spellProg.spellSaveDc !== undefined && spellProg.spellAttackBonus !== undefined && (
                              <span className="ml-auto text-[11px] text-muted-foreground">
                                {spellProg.castingAbility} · CD {spellProg.spellSaveDc} · Ataque +{spellProg.spellAttackBonus}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="flex flex-wrap items-center gap-1.5">
                          <Input
                            aria-label="Filtrar magias do compêndio"
                            className="h-8 w-36 text-xs"
                            placeholder="Filtrar magia..."
                            value={spellSearch}
                            onChange={(e) => setSpellSearch(e.target.value)}
                          />
                          <select
                            aria-label="Adicionar magia do compêndio"
                            className="h-8 min-w-[180px] flex-1 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                            value=""
                            onChange={(e) => {
                              if (e.target.value) {
                                addSpell(e.target.value)
                                e.currentTarget.value = ''
                              }
                            }}
                          >
                            <option value="">+ Do compêndio ({filteredSpells.length} magias)...</option>
                            {filteredSpells.slice(0, 60).map((mg) => (
                              <option key={mg.nome} value={mg.nome}>
                                {mg.nome} ({mg.nivel === 0 ? 'Truque' : `${mg.nivel}º`} · {mg.escola})
                              </option>
                            ))}
                          </select>
                          {actionFlash === 'add-spell' && lastAddedFeedback && (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                              <Check className="h-3 w-3" />
                              {lastAddedFeedback}
                            </span>
                          )}
                        </div>

                        <input id="field-spells" type="hidden" value={values.spells ?? ''} />

                        {showSpellCatalogCards && filteredSpells.length > 0 && (
                          <div className="flex flex-col gap-2 rounded-xl border border-violet-500/20 bg-violet-500/5 p-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                Compêndio de Magias (clique para adicionar)
                              </span>
                              {filteredSpells.length > 6 && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 px-2 text-xs text-primary"
                                  onClick={() => setShowMoreSpells((prev) => !prev)}
                                >
                                  {showMoreSpells ? 'Mostrar menos' : `Ver mais (${Math.min(filteredSpells.length, 18)})`}
                                </Button>
                              )}
                            </div>
                            <div
                              className="grid grid-cols-1 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]"
                              role="group"
                              aria-label="Escolher magias do compêndio por card"
                            >
                              {filteredSpells.slice(0, showMoreSpells ? 18 : 6).map((mg) => {
                                const det = MAGIAS_DETALHES[mg.nome]
                                const isAdded = spellList.some((s) => s.toLowerCase() === mg.nome.toLowerCase())
                                return (
                                  <ItemMagiaCard
                                    key={`catalog-spell-${mg.nome}`}
                                    compact
                                    selected={isAdded}
                                    kind="MAGIA"
                                    name={mg.nome}
                                    level={mg.nivel}
                                    damage={det?.danoOuCura ?? null}
                                    subtitle={`${mg.nivel === 0 ? 'Truque' : `${mg.nivel}º Círculo`} · ${mg.escola}`}
                                    description={det?.descricao ?? [mg.tempo && `Tempo: ${mg.tempo}`, mg.alcance && `Alcance: ${mg.alcance}`].filter(Boolean).join(' · ')}
                                    onCardClick={() => !disabled && addSpell(mg.nome)}
                                    footer={
                                      <Button
                                        type="button"
                                        size="sm"
                                        disabled={disabled}
                                        variant={isAdded ? 'secondary' : 'outline'}
                                        className="ml-auto h-7 px-2.5 text-xs"
                                        onClick={() => addSpell(mg.nome)}
                                      >
                                        {isAdded ? '✓ Na ficha' : '+ Adicionar'}
                                      </Button>
                                    }
                                  />
                                )
                              })}
                            </div>
                          </div>
                        )}

                        {spellList.length === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            Nenhuma magia adicionada. Escolha do compêndio ou digite abaixo.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {spellList.map((spellName, idx) => {
                              const meta = MAGIC_SCHOOL_MAP.get(spellName.toLowerCase())
                              const det = MAGIAS_DETALHES[spellName]
                              return (
                                <ItemMagiaCard
                                  key={`${spellName}-${idx}`}
                                  compact
                                  kind="MAGIA"
                                  name={spellName}
                                  level={meta?.nivel ?? null}
                                  damage={det?.danoOuCura ?? null}
                                  subtitle={
                                    meta
                                      ? `${meta.nivel === 0 ? 'Truque' : `${meta.nivel}º Círculo`} · ${meta.escola}`
                                      : 'Magia'
                                  }
                                  description={
                                    det?.descricao ??
                                    (meta
                                      ? [meta.tempo && `Tempo: ${meta.tempo}`, meta.alcance && `Alcance: ${meta.alcance}`]
                                          .filter(Boolean)
                                          .join(' · ')
                                      : 'Magia anotada no grimório.')
                                  }
                                  footer={
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      aria-label={`Remover magia ${spellName}`}
                                      className="ml-auto h-7 px-2 text-xs text-destructive"
                                      onClick={() => {
                                        const next = spellList.filter((_, i) => i !== idx)
                                        setField('spells', serializeEquipmentList(next))
                                      }}
                                    >
                                      <Trash2 className="mr-1 h-3.5 w-3.5" />
                                      Remover
                                    </Button>
                                  }
                                />
                              )
                            })}
                          </div>
                        )}

                        <div className="flex items-center gap-1.5">
                          <Input
                            aria-label="Nova magia"
                            placeholder="Digite uma magia e clique em Adicionar..."
                            value={newSpell}
                            onChange={(e) => setNewSpell(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                addSpell(newSpell)
                                setNewSpell('')
                              }
                            }}
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              addSpell(newSpell)
                              setNewSpell('')
                            }}
                          >
                            <Plus className="mr-1 h-3.5 w-3.5" />
                            Adicionar
                          </Button>
                        </div>
                      </div>
                    )
                  }

                  if (field.key === 'skills') {
                    const skillList = parseEquipmentList(values.skills ?? '')
                    const addSkill = (skText: string) => {
                      const clean = skText.trim()
                      if (!clean) return
                      setField('skills', serializeEquipmentList([...skillList, clean]))
                    }
                    return (
                      <div key={field.key} className="flex flex-col gap-2 sm:col-span-2">
                        <div className="flex items-center justify-between gap-2">
                          <Label htmlFor="field-skills" className="text-xs font-medium text-muted-foreground">
                            {field.label} ({skillList.length})
                          </Label>
                          <select
                            aria-label="Adicionar perícia CoC 7e"
                            className="h-7 max-w-[220px] rounded-md border border-input bg-background px-2 text-xs text-foreground"
                            value=""
                            onChange={(e) => {
                              if (e.target.value) addSkill(e.target.value)
                            }}
                          >
                            <option value="">+ Perícia do Livro...</option>
                            {COC_PERICIAS_PRESETS.map((sk) => (
                              <option key={sk.nome} value={`${sk.nome} ${sk.baseLabel}`}>
                                {sk.nome} ({sk.baseLabel})
                              </option>
                            ))}
                          </select>
                        </div>
                        <input id="field-skills" type="hidden" value={values.skills ?? ''} />
                        {skillList.length > 0 && (
                          <ul className="divide-y rounded-xl border bg-background/50">
                            {skillList.map((sk, idx) => (
                              <li key={`${sk}-${idx}`} className="flex items-center justify-between gap-2 px-3 py-1.5 text-sm">
                                <span>{sk}</span>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="h-7 px-2 text-destructive"
                                  onClick={() => setField('skills', serializeEquipmentList(skillList.filter((_, i) => i !== idx)))}
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </Button>
                              </li>
                            ))}
                          </ul>
                        )}
                        <div className="flex items-center gap-1.5">
                          <Input
                            aria-label="Nova perícia"
                            placeholder="Ex.: Encontrar 65%"
                            value={newSkill}
                            onChange={(e) => setNewSkill(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                addSkill(newSkill)
                                setNewSkill('')
                              }
                            }}
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              addSkill(newSkill)
                              setNewSkill('')
                            }}
                          >
                            <Plus className="mr-1 h-3.5 w-3.5" />
                            Adicionar
                          </Button>
                        </div>
                      </div>
                    )
                  }

                  if (field.key === 'languages' && !isCoC) {
                    const currentLangs = parseEquipmentList(values.languages ?? '')
                    const toggleLanguage = (lang: string) => {
                      const exists = currentLangs.some((l) => l.toLowerCase() === lang.toLowerCase())
                      const next = exists
                        ? currentLangs.filter((l) => l.toLowerCase() !== lang.toLowerCase())
                        : [...currentLangs, lang]
                      setField('languages', serializeEquipmentList(next))
                    }
                    const addCustomLanguage = (raw: string) => {
                      const clean = raw.trim()
                      if (!clean) return
                      if (!currentLangs.some((l) => l.toLowerCase() === clean.toLowerCase())) {
                        setField('languages', serializeEquipmentList([...currentLangs, clean]))
                      }
                    }
                    const knownSet = new Set<string>([...IDIOMAS_PADRAO_5E, ...IDIOMAS_RAROS_5E].map((l) => l.toLowerCase()))
                    const customLangs = currentLangs.filter((l) => !knownSet.has(l.toLowerCase()))

                    return (
                      <div key={field.key} className="flex flex-col gap-2 sm:col-span-2">
                        <Label htmlFor="field-languages" className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                          <Languages className="h-3.5 w-3.5 text-primary" />
                          {field.label} ({currentLangs.length})
                        </Label>
                        <input id="field-languages" type="hidden" value={values.languages ?? ''} />

                        <div className="flex flex-col gap-2 rounded-xl border bg-background/50 p-2.5">
                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                              Idiomas Padrão (Livro)
                            </span>
                            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Idiomas padrão do livro">
                              {IDIOMAS_PADRAO_5E.map((lang) => {
                                const active = currentLangs.some((l) => l.toLowerCase() === lang.toLowerCase())
                                return (
                                  <button
                                    key={lang}
                                    type="button"
                                    disabled={disabled}
                                    aria-pressed={active}
                                    onClick={() => toggleLanguage(lang)}
                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                                      active
                                        ? 'border-primary bg-primary/15 font-semibold text-primary'
                                        : 'border-border/70 bg-background/80 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                                    }`}
                                  >
                                    {active && <Check className="h-3 w-3" aria-hidden="true" />}
                                    {lang}
                                  </button>
                                )
                              })}
                            </div>
                          </div>

                          <div className="flex flex-col gap-1">
                            <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                              Idiomas Raros &amp; Secretos
                            </span>
                            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Idiomas raros do livro">
                              {IDIOMAS_RAROS_5E.map((lang) => {
                                const active = currentLangs.some((l) => l.toLowerCase() === lang.toLowerCase())
                                return (
                                  <button
                                    key={lang}
                                    type="button"
                                    disabled={disabled}
                                    aria-pressed={active}
                                    onClick={() => toggleLanguage(lang)}
                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs transition-colors ${
                                      active
                                        ? 'border-primary bg-primary/15 font-semibold text-primary'
                                        : 'border-border/70 bg-background/80 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                                    }`}
                                  >
                                    {active && <Check className="h-3 w-3" aria-hidden="true" />}
                                    {lang}
                                  </button>
                                )
                              })}
                            </div>
                          </div>

                          {customLangs.length > 0 && (
                            <div className="flex flex-wrap gap-1.5">
                              {customLangs.map((lang) => (
                                <button
                                  key={lang}
                                  type="button"
                                  disabled={disabled}
                                  aria-pressed="true"
                                  onClick={() => toggleLanguage(lang)}
                                  className="inline-flex items-center gap-1 rounded-full border border-primary bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary"
                                >
                                  <Check className="h-3 w-3" aria-hidden="true" />
                                  {lang}
                                </button>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center gap-1.5 pt-1">
                            <Input
                              aria-label="Outro idioma"
                              placeholder="Outro idioma (ex.: Telepático)..."
                              value={newLanguage}
                              onChange={(e) => setNewLanguage(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                  addCustomLanguage(newLanguage)
                                  setNewLanguage('')
                                }
                              }}
                              className="h-8 text-xs"
                            />
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-8 px-2.5 text-xs"
                              onClick={() => {
                                addCustomLanguage(newLanguage)
                                setNewLanguage('')
                              }}
                            >
                              <Plus className="mr-1 h-3.5 w-3.5" />
                              Adicionar
                            </Button>
                          </div>
                        </div>
                      </div>
                    )
                  }

                  if (field.key === 'weaponMastery' && !isCoC) {
                    const masteryEntries = parseEquipmentList(values.weaponMastery ?? '')
                    const coreMasteries = [
                      'Ágil',
                      'Afligir',
                      'Derrubar',
                      'Drenar',
                      'Empurrar',
                      'Garantido',
                      'Lentidão',
                      'Trespassar',
                    ]
                    const findMasteryKey = (entry: string): string | undefined => {
                      const match = entry.match(/\(([^)]+)\)/)
                      const candidate = match ? match[1].trim() : entry.trim()
                      return Object.keys(MAESTRIAS_DETALHES).find(
                        (k) => k.toLowerCase() === candidate.toLowerCase() || entry.toLowerCase().includes(k.toLowerCase()),
                      )
                    }
                    const addMastery = (text: string) => {
                      const clean = text.trim()
                      if (!clean) return
                      if (!masteryEntries.some((m) => m.toLowerCase() === clean.toLowerCase())) {
                        setField('weaponMastery', serializeEquipmentList([...masteryEntries, clean]))
                        setLastAddedFeedback(`Maestria "${clean}" adicionada!`)
                        setActionFlash('add-mastery')
                      }
                    }
                    return (
                      <div key={field.key} className="flex flex-col gap-2 sm:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Label htmlFor="field-weaponMastery" className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                            <Swords className="h-3.5 w-3.5 text-primary" />
                            {field.label} ({masteryEntries.length})
                          </Label>
                          <div className="flex items-center gap-2">
                            {actionFlash === 'add-mastery' && lastAddedFeedback && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                                <Check className="h-3 w-3" />
                                {lastAddedFeedback}
                              </span>
                            )}
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              className="h-6 px-2 text-xs text-primary"
                              onClick={() => setShowAllMasteries((prev) => !prev)}
                            >
                              <BookOpen className="mr-1 h-3.5 w-3.5" />
                              {showAllMasteries ? 'Ocultar guia de maestrias' : 'Guia das 8 maestrias'}
                            </Button>
                          </div>
                        </div>
                        <input id="field-weaponMastery" type="hidden" value={values.weaponMastery ?? ''} />

                        {masteryEntries.length === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            Nenhuma maestria de arma selecionada. Clique em &quot;Guia das 8 maestrias&quot; para ver os efeitos e adicionar.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2" data-testid="weapon-mastery-cards">
                            {masteryEntries.map((entry, idx) => {
                              const masteryKey = findMasteryKey(entry)
                              const desc = masteryKey
                                ? MAESTRIAS_DETALHES[masteryKey]
                                : 'Propriedade de maestria de arma (PHB 2024).'
                              return (
                                <ItemMagiaCard
                                  key={`${entry}-${idx}`}
                                  compact
                                  selected
                                  kind="ITEM"
                                  name={entry}
                                  illustration="espada"
                                  damage={masteryKey ?? 'Maestria'}
                                  badgeLabel="Propriedade"
                                  subtitle="Maestria de Arma · PHB 2024"
                                  description={desc}
                                  footer={
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      aria-label={`Remover maestria ${entry}`}
                                      className="ml-auto h-7 px-2 text-xs text-destructive"
                                      onClick={() => {
                                        const next = masteryEntries.filter((_, i) => i !== idx)
                                        setField('weaponMastery', serializeEquipmentList(next))
                                      }}
                                    >
                                      <Trash2 className="mr-1 h-3.5 w-3.5" />
                                      Remover
                                    </Button>
                                  }
                                />
                              )
                            })}
                          </div>
                        )}

                        {showAllMasteries && (
                          <div
                            className="grid grid-cols-1 gap-2.5 rounded-xl border border-primary/25 bg-primary/5 p-3 sm:grid-cols-2"
                            data-testid="weapon-mastery-guide"
                          >
                            {coreMasteries.map((mKey) => {
                              const isAdded = masteryEntries.some((e) => e.toLowerCase().includes(mKey.toLowerCase()))
                              return (
                                <ItemMagiaCard
                                  key={mKey}
                                  compact
                                  selected={isAdded}
                                  kind="ITEM"
                                  name={mKey}
                                  illustration="machado"
                                  damage="PHB 2024"
                                  badgeLabel="Regra"
                                  subtitle="Maestria de Arma"
                                  description={MAESTRIAS_DETALHES[mKey]}
                                  onCardClick={() => addMastery(mKey)}
                                  footer={
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant={isAdded ? 'secondary' : 'outline'}
                                      className="ml-auto h-7 px-2.5 text-xs"
                                      onClick={() => addMastery(mKey)}
                                    >
                                      {isAdded ? '✓ Na ficha' : `Adicionar ${mKey}`}
                                    </Button>
                                  }
                                />
                              )
                            })}
                          </div>
                        )}

                        <div className="flex items-center gap-1.5">
                          <Input
                            aria-label="Nova maestria de arma"
                            placeholder="Ex.: Espada Longa (Drenar)..."
                            value={newMastery}
                            onChange={(e) => setNewMastery(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                addMastery(newMastery)
                                setNewMastery('')
                              }
                            }}
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              addMastery(newMastery)
                              setNewMastery('')
                            }}
                          >
                            <Plus className="mr-1 h-3.5 w-3.5" />
                            Adicionar
                          </Button>
                        </div>
                      </div>
                    )
                  }

                  if (field.key === 'equipment') {
                    const items = parseEquipmentList(values.equipment ?? '')
                    const addItem = (itemText: string) => {
                      const clean = itemText.trim()
                      if (!clean) return
                      const nextEq = serializeEquipmentList([...items, clean])
                      setValues((prev) => applyDefenseFormulas({ ...prev, equipment: nextEq }))
                      setLastAddedFeedback(`"${clean}" adicionado!`)
                      setActionFlash('add-equipment')
                    }
                    const eqQuery = equipmentSearch.trim().toLowerCase()
                    const filteredItems = eqQuery
                      ? ITENS_PRESETS.filter(
                          (it) =>
                            it.nome.toLowerCase().includes(eqQuery) ||
                            it.tipo.toLowerCase().includes(eqQuery) ||
                            (it.detalhes ?? '').toLowerCase().includes(eqQuery),
                        )
                      : ITENS_PRESETS
                    const selectedClassKits = values.class ? (KITS_INICIAIS_CLASSE[values.class] ?? []) : []
                    const serializedCurrent = serializeEquipmentList(items)
                    return (
                      <div key={field.key} className="flex flex-col gap-2 sm:col-span-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <Label htmlFor="field-equipment" className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                            <Backpack className="h-3.5 w-3.5 text-amber-500" />
                            {field.label} ({items.length})
                          </Label>
                          <div className="flex items-center gap-1.5">
                            {actionFlash === 'add-equipment' && lastAddedFeedback && (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:text-emerald-300">
                                <Check className="h-3 w-3" />
                                {lastAddedFeedback}
                              </span>
                            )}
                            <Button
                              type="button"
                              size="sm"
                              variant="ghost"
                              aria-pressed={showEquipmentCatalogCards}
                              aria-label={showEquipmentCatalogCards ? 'Ocultar cards de equipamentos do compêndio' : 'Escolher equipamentos por cards'}
                              className="h-6 px-2 text-xs text-primary"
                              onClick={() => setShowEquipmentCatalogCards((prev) => !prev)}
                            >
                              <Layers className="mr-1 h-3.5 w-3.5" />
                              {showEquipmentCatalogCards ? 'Ocultar cards do compêndio' : 'Escolher por cards'}
                            </Button>
                          </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <Input
                            aria-label="Filtrar equipamentos do compêndio"
                            className="h-8 w-36 text-xs"
                            placeholder="Filtrar item..."
                            value={equipmentSearch}
                            onChange={(e) => setEquipmentSearch(e.target.value)}
                          />
                          <select
                            aria-label="Adicionar equipamento do compêndio"
                            className="h-8 min-w-[180px] flex-1 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                            value=""
                            onChange={(e) => {
                              if (e.target.value) {
                                addItem(e.target.value)
                                e.currentTarget.value = ''
                              }
                            }}
                          >
                            <option value="">+ Do compêndio ({filteredItems.length} itens)...</option>
                            {filteredItems.slice(0, 80).map((it) => (
                              <option key={it.nome} value={it.nome}>
                                {it.nome} ({it.tipo})
                              </option>
                            ))}
                          </select>
                        </div>
                        <input id="field-equipment" type="hidden" value={values.equipment ?? ''} />

                        {showEquipmentCatalogCards && filteredItems.length > 0 && (
                          <div className="flex flex-col gap-2 rounded-xl border border-amber-500/20 bg-amber-500/5 p-2.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                                Compêndio de Equipamentos (clique para adicionar)
                              </span>
                              {filteredItems.length > 6 && (
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 px-2 text-xs text-primary"
                                  onClick={() => setShowMoreEquipment((prev) => !prev)}
                                >
                                  {showMoreEquipment ? 'Mostrar menos' : `Ver mais (${Math.min(filteredItems.length, 18)})`}
                                </Button>
                              )}
                            </div>
                            <div
                              className="grid grid-cols-1 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]"
                              role="group"
                              aria-label="Escolher equipamentos do compêndio por card"
                            >
                              {filteredItems.slice(0, showMoreEquipment ? 18 : 6).map((it) => {
                                const isAdded = items.some((i) => i.toLowerCase() === it.nome.toLowerCase())
                                return (
                                  <ItemMagiaCard
                                    key={`catalog-item-${it.nome}`}
                                    compact
                                    selected={isAdded}
                                    kind="ITEM"
                                    name={it.nome}
                                    rarity={it.raridade ?? null}
                                    subtitle={[it.tipo, it.raridade].filter(Boolean).join(' · ')}
                                    description={it.detalhes ?? 'Item do compêndio.'}
                                    onCardClick={() => !disabled && addItem(it.nome)}
                                    footer={
                                      <Button
                                        type="button"
                                        size="sm"
                                        disabled={disabled}
                                        variant={isAdded ? 'secondary' : 'outline'}
                                        className="ml-auto h-7 px-2.5 text-xs"
                                        onClick={() => addItem(it.nome)}
                                      >
                                        {isAdded ? '✓ Na ficha' : '+ Adicionar'}
                                      </Button>
                                    }
                                  />
                                )
                              })}
                            </div>
                          </div>
                        )}

                        {selectedClassKits.length > 0 && (
                          <div className="flex flex-col gap-1.5 rounded-xl border border-amber-500/25 bg-amber-500/5 p-2.5">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                              Kits iniciais do livro ({values.class})
                            </span>
                            <div
                              className="grid grid-cols-1 gap-1.5 sm:grid-cols-3"
                              role="group"
                              aria-label={`Kits iniciais de ${values.class}`}
                            >
                              {selectedClassKits.map((kit) => {
                                const isActiveKit = serializedCurrent === serializeEquipmentList(kit.items)
                                return (
                                  <button
                                    key={kit.id}
                                    type="button"
                                    disabled={disabled}
                                    aria-pressed={isActiveKit}
                                    onClick={() => setField('equipment', serializeEquipmentList(kit.items))}
                                    className={`flex flex-col items-start rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                                      isActiveKit
                                        ? 'border-primary bg-primary/10 ring-1 ring-primary/60'
                                        : 'border-border/70 bg-background/70 hover:border-primary/40'
                                    }`}
                                  >
                                    <span className="text-xs font-semibold text-foreground">{kit.label}</span>
                                    <span className="text-[11px] text-muted-foreground">{kit.subtitle}</span>
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )}

                        {items.length === 0 ? (
                          <p className="text-xs text-muted-foreground">
                            Nenhum equipamento listado. Adicione pelo compêndio ou digite abaixo.
                          </p>
                        ) : (
                          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                            {items.map((item, idx) => {
                              const preset = ITENS_PRESETS.find(
                                (p) => p.nome.toLowerCase() === item.toLowerCase(),
                              )
                              return (
                                <ItemMagiaCard
                                  key={`${item}-${idx}`}
                                  compact
                                  kind="ITEM"
                                  name={item}
                                  rarity={preset?.raridade ?? null}
                                  subtitle={
                                    preset
                                      ? [preset.tipo, preset.raridade].filter(Boolean).join(' · ')
                                      : 'Equipamento'
                                  }
                                  description={preset?.detalhes ?? 'Item equipado na mochila do personagem.'}
                                  footer={
                                    <Button
                                      type="button"
                                      size="sm"
                                      variant="ghost"
                                      aria-label={`Remover equipamento ${item}`}
                                      className="ml-auto h-7 px-2 text-xs text-destructive"
                                      onClick={() => {
                                        const next = items.filter((_, i) => i !== idx)
                                        setField('equipment', serializeEquipmentList(next))
                                      }}
                                    >
                                      <Trash2 className="mr-1 h-3.5 w-3.5" />
                                      Remover
                                    </Button>
                                  }
                                />
                              )
                            })}
                          </div>
                        )}

                        <div className="flex items-center gap-1.5">
                          <Input
                            aria-label="Novo equipamento"
                            placeholder="Digite um equipamento e clique em Adicionar..."
                            value={newEquipment}
                            onChange={(e) => setNewEquipment(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault()
                                addItem(newEquipment)
                                setNewEquipment('')
                              }
                            }}
                          />
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              addItem(newEquipment)
                              setNewEquipment('')
                            }}
                          >
                            <Plus className="mr-1 h-3.5 w-3.5" />
                            Adicionar
                          </Button>
                        </div>
                      </div>
                    )
                  }

                  if (field.key === 'illustration') {
                    const selectedKey = values.illustration ?? ''
                    return (
                      <div key={field.key} className="flex flex-col gap-2 sm:col-span-2">
                        <Label htmlFor="field-illustration" className="text-xs font-medium text-muted-foreground">
                          {field.label}
                        </Label>
                        <select
                          id="field-illustration"
                          className="h-9 rounded-md border border-input bg-background px-3 text-sm text-foreground"
                          value={selectedKey}
                          onChange={(e) => setField('illustration', e.target.value)}
                        >
                          <option value="">Automática (pelo nome/tipo)</option>
                          {RPG_ILLUSTRATION_KEYS.map((k) => (
                            <option key={k} value={k}>
                              {RPG_ILLUSTRATIONS[k].label}
                            </option>
                          ))}
                        </select>
                        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-10">
                          {RPG_ILLUSTRATION_KEYS.map((k) => {
                            const item = RPG_ILLUSTRATIONS[k]
                            const active = selectedKey === k
                            return (
                              <button
                                key={k}
                                type="button"
                                onClick={() => setField('illustration', active ? '' : k)}
                                aria-pressed={active}
                                aria-label={`Ilustração ${item.label}`}
                                className={`flex flex-col items-center justify-center gap-1 rounded-xl border p-1.5 text-[10px] transition-colors ${
                                  active
                                    ? 'border-primary bg-primary/15 font-semibold text-primary'
                                    : 'border-border/60 bg-background/60 text-muted-foreground hover:border-primary/40 hover:text-foreground'
                                }`}
                              >
                                <span className={item.accentClass}>{item.render('h-7 w-7')}</span>
                                <span className="max-w-full truncate">{item.label}</span>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                    )
                  }

                  const fullWidth =
                    field.type === 'textarea' || field.type === 'checklist'
                  const spanTwo =
                    section.key === 'roleplay'
                      ? field.key === 'backstory' || field.key === 'notes'
                      : fullWidth
                  return (
                    <div
                      key={field.key}
                      className={`flex flex-col gap-1.5 ${spanTwo ? 'sm:col-span-2' : ''}`}
                    >
                      <Label htmlFor={`field-${field.key}`} className="text-xs font-medium text-muted-foreground">
                        {field.label}
                        {field.required && <span className="text-destructive"> *</span>}
                      </Label>
                      <FieldInput
                        field={field}
                        value={values[field.key] ?? ''}
                        onChange={(v) => setField(field.key, v)}
                      />
                    </div>
                  )
                })}
              </CardContent>
            </Card>
          )
        })}
      </div>

      <div className="glass sticky bottom-4 z-10 flex items-center justify-between rounded-xl border px-4 py-3 shadow-md">
        <span className="text-xs text-muted-foreground">
          {name.trim() ? `Editando: ${name}` : 'Preencha os campos obrigatórios (*) para salvar'}
        </span>
        <Button type="submit" disabled={disabled}>
          Salvar ficha
        </Button>
      </div>
      <SubclassDetailsDialog
        open={Boolean(subclassDialog)}
        onClose={() => setSubclassDialog(null)}
        classe={subclassDialog?.classe ?? ''}
        selectedSubclass={subclassDialog?.selected ?? ''}
        onSelectSubclass={subclassDialog?.onSelect}
      />
    </form>
  )
}
