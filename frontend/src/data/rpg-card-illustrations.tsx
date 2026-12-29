import type { ReactNode } from 'react'

export type RpgIllustrationKey =
  | 'machado'
  | 'espada'
  | 'adaga'
  | 'arco'
  | 'martelo'
  | 'lanca'
  | 'pistola'
  | 'escudo'
  | 'armadura'
  | 'pocao'
  | 'pergaminho'
  | 'anel'
  | 'varinha'
  | 'mochila'
  | 'fogo'
  | 'raio'
  | 'gelo'
  | 'cura'
  | 'necromancia'
  | 'arcano'

export interface RpgIllustrationMeta {
  key: RpgIllustrationKey
  label: string
  category: 'arma' | 'equipamento' | 'magia'
  accentClass: string
  glowClass: string
  render: (className?: string) => ReactNode
}

export const RPG_ILLUSTRATION_KEYS: RpgIllustrationKey[] = [
  'machado',
  'espada',
  'adaga',
  'arco',
  'martelo',
  'lanca',
  'pistola',
  'escudo',
  'armadura',
  'pocao',
  'pergaminho',
  'anel',
  'varinha',
  'mochila',
  'fogo',
  'raio',
  'gelo',
  'cura',
  'necromancia',
  'arcano',
]

export const RPG_PIXEL_ICONS: Partial<Record<RpgIllustrationKey, string>> = {
  machado: '/pixel-creator/icons/icon_axe.png',
  espada: '/pixel-creator/icons/icon_knight_sword.png',
  adaga: '/pixel-creator/icons/icon_dagger.png',
  arco: '/pixel-creator/icons/icon_bow.png',
  martelo: '/pixel-creator/icons/icon_hammer.png',
  lanca: '/pixel-creator/weapon_halberd.png',
  pistola: '/pixel-creator/weapon_pistol.png',
  armadura: '/pixel-creator/armor_knight.png',
  pocao: '/pixel-creator/icons/icon_potion_red.png',
  pergaminho: '/pixel-creator/weapon_tome.png',
  anel: '/pixel-creator/icons/icon_coin.png',
  varinha: '/pixel-creator/icons/icon_staff_red.png',
  mochila: '/pixel-creator/icons/icon_chest.png',
  fogo: '/pixel-creator/icons/icon_staff_red.png',
  gelo: '/pixel-creator/icons/icon_potion_blue.png',
  cura: '/pixel-creator/icons/icon_potion_green.png',
  necromancia: '/pixel-creator/icons/icon_skull.png',
  arcano: '/pixel-creator/icons/icon_staff_green.png',
}

export const RPG_ILLUSTRATIONS: Record<RpgIllustrationKey, RpgIllustrationMeta> = {
  machado: {
    key: 'machado',
    label: 'Machado',
    category: 'arma',
    accentClass: 'text-amber-600 dark:text-amber-400',
    glowClass: 'from-amber-500/20 via-orange-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        {/* Cabo de madeira com faixas de couro (inspirado no rabisco!) */}
        <path
          d="M52 22 L62 84 C62.5 86.5 58.5 87.5 57.5 85 L46 23 Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M49 38 L55 36 M51 49 L57 47 M53 60 L59 58 M55 71 L60 69" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        {/* Olhal / topo do machado */}
        <circle cx="49" cy="21" r="4.5" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="2.5" />
        {/* Lâmina curva de batalha */}
        <path
          d="M47 22 C37 25 29 19 25 14 C16 24 16 43 25 54 C30 46 38 39 49 37 Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path
          d="M27 19 C21 28 21 41 27 49"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.7"
        />
      </svg>
    ),
  },
  espada: {
    key: 'espada',
    label: 'Espada',
    category: 'arma',
    accentClass: 'text-slate-700 dark:text-slate-200',
    glowClass: 'from-slate-400/20 via-sky-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <g transform="rotate(45 48 48)">
          {/* Lâmina simétrica centrada em x = 48 */}
          <path
            d="M48 9 L53.5 17 V58 H42.5 V17 Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M48 18 V54" stroke="currentColor" strokeWidth="1.6" strokeOpacity="0.65" strokeLinecap="round" />
          {/* Guarda centrada em x = 48 */}
          <path d="M33 58 H63" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          {/* Cabo alinhado ao eixo x = 48 */}
          <rect
            x="44.5"
            y="58"
            width="7"
            height="19"
            rx="1.5"
            fill="currentColor"
            fillOpacity="0.28"
            stroke="currentColor"
            strokeWidth="2.6"
          />
          {/* Pomo centrado em x = 48 */}
          <circle cx="48" cy="82" r="4.5" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="2.5" />
        </g>
      </svg>
    ),
  },
  adaga: {
    key: 'adaga',
    label: 'Adaga',
    category: 'arma',
    accentClass: 'text-emerald-700 dark:text-emerald-300',
    glowClass: 'from-emerald-500/20 via-teal-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <g transform="rotate(45 48 48)">
          {/* Lâmina curta e larga centrada em x = 48 */}
          <path
            d="M48 16 C52 24 54.5 34 54.5 55 H41.5 C41.5 34 44 24 48 16 Z"
            fill="currentColor"
            fillOpacity="0.18"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M48 24 V52" stroke="currentColor" strokeWidth="1.5" strokeOpacity="0.6" strokeLinecap="round" />
          {/* Guarda centrada em x = 48 */}
          <path d="M35 55 H61" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
          {/* Cabo centrado em x = 48 */}
          <rect
            x="44.5"
            y="55"
            width="7"
            height="17"
            rx="1.5"
            fill="currentColor"
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth="2.6"
          />
          <circle cx="48" cy="77" r="3.8" fill="currentColor" />
        </g>
      </svg>
    ),
  },
  arco: {
    key: 'arco',
    label: 'Arco',
    category: 'arma',
    accentClass: 'text-lime-700 dark:text-lime-400',
    glowClass: 'from-lime-500/20 via-emerald-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <path d="M30 16 C64 24 68 70 30 80" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
        <path d="M30 16 L30 80" stroke="currentColor" strokeWidth="1.6" strokeDasharray="2 2" />
        <path d="M20 48 L74 48" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        <path d="M65 41 L76 48 L65 55" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M20 43 L26 48 L20 53" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  martelo: {
    key: 'martelo',
    label: 'Martelo',
    category: 'arma',
    accentClass: 'text-stone-700 dark:text-stone-300',
    glowClass: 'from-stone-500/25 via-amber-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <rect x="24" y="18" width="48" height="22" rx="4" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="3" />
        <path d="M33 18 V40 M63 18 V40" stroke="currentColor" strokeWidth="2" strokeOpacity="0.65" />
        <path d="M45 40 V80 C45 82 51 82 51 80 V40" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="2.8" />
      </svg>
    ),
  },
  lanca: {
    key: 'lanca',
    label: 'Lança',
    category: 'arma',
    accentClass: 'text-orange-700 dark:text-orange-300',
    glowClass: 'from-orange-500/20 via-amber-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <g transform="rotate(45 48 48)">
          <path d="M48 31 V86" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <path
            d="M48 10 L55 27 L48 33 L41 27 Z"
            fill="currentColor"
            fillOpacity="0.24"
            stroke="currentColor"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path d="M43 35 H53" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      </svg>
    ),
  },
  pistola: {
    key: 'pistola',
    label: 'Arma de Fogo',
    category: 'arma',
    accentClass: 'text-amber-700 dark:text-amber-300',
    glowClass: 'from-amber-500/20 via-zinc-500/10 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <path
          d="M18 36 H74 V45 H46 L38 54 L33 74 H21 L27 50 L18 46 Z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <circle cx="42" cy="43" r="5" stroke="currentColor" strokeWidth="2.2" />
        <path d="M44 48 C48 53 45 57 39 56" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M78 38 L84 35 M79 42 H86" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  escudo: {
    key: 'escudo',
    label: 'Escudo',
    category: 'equipamento',
    accentClass: 'text-sky-700 dark:text-sky-300',
    glowClass: 'from-sky-500/20 via-blue-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <path
          d="M48 14 L74 24 V47 C74 64 62 76 48 83 C34 76 22 64 22 47 V24 Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M48 22 V75 M29 45 H67" stroke="currentColor" strokeWidth="2.2" strokeOpacity="0.65" />
        <circle cx="48" cy="45" r="6" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="2.4" />
      </svg>
    ),
  },
  armadura: {
    key: 'armadura',
    label: 'Armadura',
    category: 'equipamento',
    accentClass: 'text-indigo-700 dark:text-indigo-300',
    glowClass: 'from-indigo-500/20 via-slate-500/10 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <path
          d="M34 18 L20 26 L25 42 L32 39 V76 H64 V39 L71 42 L76 26 L62 18 C58 25 38 25 34 18 Z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M48 26 V76 M32 52 H64" stroke="currentColor" strokeWidth="2" strokeOpacity="0.65" />
      </svg>
    ),
  },
  pocao: {
    key: 'pocao',
    label: 'Poção',
    category: 'equipamento',
    accentClass: 'text-rose-600 dark:text-rose-400',
    glowClass: 'from-rose-500/25 via-pink-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <rect x="41" y="14" width="14" height="8" rx="2" fill="currentColor" fillOpacity="0.35" stroke="currentColor" strokeWidth="2.4" />
        <path d="M38 22 H58 M43 22 V34 L27 54 C22 61 26 78 38 80 H58 C70 78 74 61 69 54 L53 34 V22" stroke="currentColor" strokeWidth="2.8" strokeLinejoin="round" />
        <path
          d="M28 59 C36 55 44 63 52 59 C60 55 66 58 69 61 C69 72 63 78 56 78 H40 C32 78 27 71 28 59 Z"
          fill="currentColor"
          fillOpacity="0.28"
        />
        <circle cx="42" cy="67" r="2.5" fill="currentColor" />
        <circle cx="53" cy="63" r="2" fill="currentColor" />
      </svg>
    ),
  },
  pergaminho: {
    key: 'pergaminho',
    label: 'Pergaminho',
    category: 'equipamento',
    accentClass: 'text-amber-700 dark:text-amber-300',
    glowClass: 'from-amber-500/20 via-yellow-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <path
          d="M28 20 H68 C72 20 74 24 72 28 L66 72 C65 76 61 78 57 78 H24 C20 78 18 74 20 70 L26 24 C26.5 21.5 27 20 28 20 Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path d="M34 35 H60 M32 47 H58 M30 59 H50" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    ),
  },
  anel: {
    key: 'anel',
    label: 'Anel / Relíquia',
    category: 'equipamento',
    accentClass: 'text-yellow-600 dark:text-yellow-400',
    glowClass: 'from-yellow-500/25 via-amber-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <circle cx="48" cy="56" r="21" stroke="currentColor" strokeWidth="4" />
        <circle cx="48" cy="56" r="15" stroke="currentColor" strokeWidth="1.8" strokeOpacity="0.6" />
        <path d="M40 27 L48 17 L56 27 L52 36 H44 Z" fill="currentColor" fillOpacity="0.32" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round" />
      </svg>
    ),
  },
  varinha: {
    key: 'varinha',
    label: 'Varinha / Cajado',
    category: 'magia',
    accentClass: 'text-violet-600 dark:text-violet-400',
    glowClass: 'from-violet-500/25 via-purple-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <path d="M22 76 L62 36" stroke="currentColor" strokeWidth="3.6" strokeLinecap="round" />
        <circle cx="67" cy="31" r="8" fill="currentColor" fillOpacity="0.26" stroke="currentColor" strokeWidth="2.6" />
        <path d="M67 14 V19 M84 31 H79 M78 19 L74 23 M55 19 L59 23" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    ),
  },
  mochila: {
    key: 'mochila',
    label: 'Equipamento',
    category: 'equipamento',
    accentClass: 'text-amber-800 dark:text-amber-300',
    glowClass: 'from-amber-600/20 via-stone-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <path d="M38 24 C38 17 58 17 58 24" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
        <rect x="24" y="25" width="48" height="53" rx="11" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="2.8" />
        <path d="M24 44 H72" stroke="currentColor" strokeWidth="2.4" />
        <rect x="42" y="40" width="12" height="10" rx="2" fill="currentColor" fillOpacity="0.3" stroke="currentColor" strokeWidth="2.2" />
      </svg>
    ),
  },
  fogo: {
    key: 'fogo',
    label: 'Chama / Evocação',
    category: 'magia',
    accentClass: 'text-orange-600 dark:text-orange-400',
    glowClass: 'from-orange-500/25 via-red-500/10 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <path
          d="M50 14 C54 28 72 35 72 55 C72 71 61 82 48 82 C34 82 24 71 24 56 C24 44 31 35 37 29 C36 37 41 41 44 41 C41 31 44 21 50 14 Z"
          fill="currentColor"
          fillOpacity="0.22"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M48 48 C53 54 58 58 58 66 C58 72 53 77 48 77 C42 77 38 72 38 66 C38 60 43 54 48 48 Z"
          fill="currentColor"
          fillOpacity="0.35"
        />
      </svg>
    ),
  },
  raio: {
    key: 'raio',
    label: 'Relâmpago / Trovão',
    category: 'magia',
    accentClass: 'text-yellow-500 dark:text-yellow-300',
    glowClass: 'from-yellow-400/25 via-sky-500/10 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <path
          d="M55 14 L27 52 H47 L40 82 L69 44 H49 Z"
          fill="currentColor"
          fillOpacity="0.24"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  gelo: {
    key: 'gelo',
    label: 'Gelo / Cristal',
    category: 'magia',
    accentClass: 'text-cyan-600 dark:text-cyan-300',
    glowClass: 'from-cyan-500/25 via-sky-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <path d="M48 14 V82 M18 31 L78 65 M78 31 L18 65" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
        <polygon
          points="48,32 62,40 62,56 48,64 34,56 34,40"
          fill="currentColor"
          fillOpacity="0.2"
          stroke="currentColor"
          strokeWidth="2.4"
        />
      </svg>
    ),
  },
  cura: {
    key: 'cura',
    label: 'Cura / Luz Divina',
    category: 'magia',
    accentClass: 'text-emerald-600 dark:text-emerald-400',
    glowClass: 'from-emerald-500/25 via-amber-400/10 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <circle cx="48" cy="48" r="28" fill="currentColor" fillOpacity="0.1" stroke="currentColor" strokeWidth="2.4" strokeDasharray="4 3" />
        <path
          d="M42 26 H54 V42 H70 V54 H54 V70 H42 V54 H26 V42 H42 Z"
          fill="currentColor"
          fillOpacity="0.25"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  necromancia: {
    key: 'necromancia',
    label: 'Necromancia / Sombra',
    category: 'magia',
    accentClass: 'text-purple-700 dark:text-purple-300',
    glowClass: 'from-purple-600/25 via-fuchsia-500/5 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <path
          d="M48 18 C31 18 22 31 22 46 C22 56 27 63 34 67 V77 H62 V67 C69 63 74 56 74 46 C74 31 65 18 48 18 Z"
          fill="currentColor"
          fillOpacity="0.18"
          stroke="currentColor"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <circle cx="38" cy="46" r="5.5" fill="currentColor" />
        <circle cx="58" cy="46" r="5.5" fill="currentColor" />
        <path d="M45 57 L48 52 L51 57 Z M42 70 V77 M48 70 V77 M54 70 V77" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    ),
  },
  arcano: {
    key: 'arcano',
    label: 'Selo Arcano',
    category: 'magia',
    accentClass: 'text-indigo-600 dark:text-indigo-400',
    glowClass: 'from-indigo-500/25 via-violet-500/10 to-transparent',
    render: (cls = 'h-24 w-24') => (
      <svg aria-hidden="true" viewBox="0 0 96 96" fill="none" className={cls}>
        <circle cx="48" cy="48" r="30" stroke="currentColor" strokeWidth="2.5" />
        <polygon
          points="48,20 69,62 27,62"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="2.4"
        />
        <polygon
          points="48,76 69,34 27,34"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="2.4"
        />
        <circle cx="48" cy="48" r="6" fill="currentColor" fillOpacity="0.35" />
      </svg>
    ),
  },
}

export function isRpgIllustrationKey(value: unknown): value is RpgIllustrationKey {
  return typeof value === 'string' && value in RPG_ILLUSTRATIONS
}

export function inferRpgIllustration(input: {
  illustration?: string | null
  name?: string
  kind?: 'ITEM' | 'MAGIA'
  typeOrSchool?: string | null
  description?: string | null
}): RpgIllustrationKey {
  if (input.illustration && isRpgIllustrationKey(input.illustration)) {
    return input.illustration
  }

  const text = `${input.name ?? ''} ${input.typeOrSchool ?? ''} ${input.description ?? ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  if (/\b(machad\w*|alabard\w*|greataxe\w*|handaxe\w*|battleaxe\w*)\b/.test(text)) return 'machado'
  if (
    /\b(pistola\w*|revolver\w*|mosquete\w*|musket\w*|rifle\w*|bacamarte\w*|blunderbuss\w*|espingarda\w*|arma de fogo|timestopper|piecemaker|metralhadora\w*|carabina\w*)\b/.test(
      text,
    )
  ) {
    return 'pistola'
  }
  if (/\b(adaga\w*|punhal|punhais|faca\w*|rapiera\w*|cimitarra\w*|sabre\w*)\b/.test(text)) return 'adaga'
  if (/\b(arco\w*|besta\w*|flecha\w*|virote\w*|aljava\w*)\b/.test(text)) return 'arco'
  if (/\b(martelo\w*|maca\w*|clava\w*|malho\w*|mangual|bastao|bastoes)\b/.test(text)) return 'martelo'
  if (/\b(lanca\w*|tridente\w*|azagaia\w*|pique\w*|glaive\w*)\b/.test(text)) return 'lanca'
  if (/\b(espada\w*|lamina\w*|montante\w*|claymore\w*)\b/.test(text)) return 'espada'
  if (/\b(escudo\w*|broquel|barreira\w*|protecao)\b/.test(text)) return 'escudo'
  if (/\b(armadura\w*|cota\w*|peitoral|couraca\w*|placas|couro batido)\b/.test(text)) return 'armadura'
  if (/\b(pocao|pocoes|elixir\w*|frasco\w*|antidoto\w*|oleo\w*|veneno\w*)\b/.test(text)) return 'pocao'
  if (/\b(pergaminho\w*|tomo\w*|grimorio\w*|livro\w*|carta\w*)\b/.test(text)) return 'pergaminho'
  if (/\b(anel|aneis|amuleto\w*|colar\w*|coroa\w*|joia\w*|reliquia\w*|capa\w*|manto\w*|bota\w*)\b/.test(text)) {
    return 'anel'
  }
  if (/\b(varinha\w*|cajado\w*|cetro\w*|orbe\w*)\b/.test(text)) return 'varinha'

  if (input.kind === 'MAGIA') {
    if (/\b(fogo|igne\w*|chama\w*|incend\w*|meteoro\w*|calor|lava|combust\w*)\b/.test(text)) return 'fogo'
    if (/\b(relampago\w*|eletric\w*|trovao|trovejant\w*|raio\w*|tempestade\w*)\b/.test(text)) return 'raio'
    if (/\b(gelo|gelid\w*|frio|nevasca\w*|congel\w*)\b/.test(text)) return 'gelo'
    if (
      /\b(cura\w*|vitalidade|restaur\w*|reviv\w*|moribund\w*|auxilio|bencao|sagrad\w*|radiant\w*)\b/.test(text)
    ) {
      return 'cura'
    }
    if (
      /\b(necroman\w*|morto\w*|funebre\w*|osso\w*|zumbi\w*|esqueleto\w*|trevas|sombra\w*|vampir\w*)\b/.test(text)
    ) {
      return 'necromancia'
    }
    if (/\b(evocacao)\b/.test(text)) return 'fogo'
    if (/\b(abjuracao)\b/.test(text)) return 'escudo'
    return 'arcano'
  }

  const tipo = (input.typeOrSchool ?? '').toLowerCase()
  if (tipo.includes('arma')) return 'espada'
  if (tipo.includes('armadura')) return 'armadura'
  if (tipo.includes('poção') || tipo.includes('pocao')) return 'pocao'
  if (tipo.includes('pergaminho')) return 'pergaminho'
  if (tipo.includes('varinha') || tipo.includes('bastão')) return 'varinha'
  if (tipo.includes('anel')) return 'anel'

  return 'mochila'
}

const DICE_EXTRACT_REGEX = /\b(\d+d\d+(?:\s*[+-]\s*\d+)?)\b/i
const STRICT_DICE_REGEX = /^(\d+)d(\d+)([+-]\d+)?$/i

export function extractDiceFormula(raw?: string | null): string | null {
  if (!raw) return null
  const match = raw.match(DICE_EXTRACT_REGEX)
  if (!match) return null
  return match[1].replace(/\s+/g, '').toLowerCase()
}

export interface CardRollOutcome {
  formula: string
  total: number
  rolls: number[]
  bonus: number
}

export function rollCardDiceFormula(rawFormula: string): CardRollOutcome | null {
  const clean = extractDiceFormula(rawFormula)
  if (!clean) return null
  const match = clean.match(STRICT_DICE_REGEX)
  if (!match) return null
  const count = Math.min(30, Math.max(1, Number(match[1])))
  const sides = Math.min(100, Math.max(2, Number(match[2])))
  const bonus = match[3] ? Number(match[3]) : 0
  const rolls: number[] = []
  let sum = 0
  for (let i = 0; i < count; i++) {
    const r = 1 + Math.floor(Math.random() * sides)
    rolls.push(r)
    sum += r
  }
  return {
    formula: clean,
    total: Math.max(0, sum + bonus),
    rolls,
    bonus,
  }
}

export function getRarityBadgeClass(rarity?: string | null): string {
  const key = (rarity ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')

  switch (key) {
    case 'comum':
      return 'border-zinc-400/40 bg-zinc-500/15 text-zinc-700 dark:text-zinc-300'
    case 'incomum':
      return 'border-emerald-500/45 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
    case 'raro':
      return 'border-sky-500/45 bg-sky-500/15 text-sky-700 dark:text-sky-300'
    case 'muito raro':
      return 'border-violet-500/45 bg-violet-500/15 text-violet-700 dark:text-violet-300'
    case 'lendario':
      return 'border-amber-500/55 bg-amber-500/20 text-amber-700 dark:text-amber-300'
    case 'artefato':
      return 'border-rose-500/55 bg-rose-500/20 text-rose-700 dark:text-rose-300'
    default:
      return 'border-border bg-muted/60 text-foreground'
  }
}

export function inferFallbackBadge(input: {
  name?: string | null
  damage?: string | null
  description?: string | null
  kind?: 'ITEM' | 'MAGIA'
  level?: number | null
  rarity?: string | null
}): { value: string; label: string; rollFormula: string | null } {
  const isHealContext =
    /\b(curativ\w*|cura\w*|vitalidade|restaur\w*|regenera\w*|auxilio|pontos de vida)\b/i.test(
      `${input.name ?? ''} ${input.description ?? ''}`,
    ) && !/\b(dano)\b/i.test(input.description ?? '')

  const explicit = input.damage?.trim()
  if (explicit) {
    const formula = extractDiceFormula(explicit)
    return {
      value: explicit,
      label: isHealContext ? 'Cura' : 'Dano',
      rollFormula: formula,
    }
  }

  const fromDesc = extractDiceFormula(input.description)
  if (fromDesc) {
    return {
      value: fromDesc,
      label: isHealContext ? 'Cura' : 'Dano',
      rollFormula: fromDesc,
    }
  }

  const caMatch = (input.description ?? '').match(/\bCA\s*(\+?\d+)/i)
  if (caMatch) {
    return {
      value: caMatch[1],
      label: 'CA',
      rollFormula: null,
    }
  }

  if (input.kind === 'MAGIA' && typeof input.level === 'number') {
    return {
      value: input.level === 0 ? '0' : `${input.level}º`,
      label: input.level === 0 ? 'Truque' : 'Círculo',
      rollFormula: null,
    }
  }

  if (input.rarity && input.rarity !== 'Nenhum') {
    return {
      value: input.rarity,
      label: 'Raridade',
      rollFormula: null,
    }
  }

  return {
    value: '—',
    label: 'Dano',
    rollFormula: null,
  }
}
