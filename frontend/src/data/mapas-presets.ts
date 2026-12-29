export interface MapaPreset {
  id: string
  nome: string
  subtitulo: string
  defaultCols: number
  defaultRows: number
  imageUrl: string
}

function svgToDataUri(svg: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`
}

const TAVERN_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 750">
  <defs>
    <pattern id="planks" width="100" height="30" patternUnits="userSpaceOnUse">
      <rect width="100" height="30" fill="#4a2e1b"/>
      <line x1="0" y1="0" x2="100" y2="0" stroke="#2d1a0e" stroke-width="2"/>
      <line x1="50" y1="0" x2="50" y2="30" stroke="#382112" stroke-width="1.5"/>
    </pattern>
    <radialGradient id="fireGlow" cx="50%" cy="8%" r="45%">
      <stop offset="0%" stop-color="#ff9d2e" stop-opacity="0.55"/>
      <stop offset="55%" stop-color="#ff6b00" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#000000" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1000" height="750" fill="#23170f"/>
  <rect x="35" y="35" width="930" height="680" fill="url(#planks)" stroke="#704a2e" stroke-width="14"/>
  <!-- Tapete central -->
  <rect x="310" y="230" width="380" height="290" rx="10" fill="#6e1d24" stroke="#c89b3c" stroke-width="6"/>
  <rect x="328" y="248" width="344" height="254" rx="6" fill="none" stroke="#c89b3c" stroke-width="2" stroke-dasharray="10 6"/>
  <!-- Lareira norte -->
  <rect x="410" y="25" width="180" height="55" rx="6" fill="#52525b" stroke="#27272a" stroke-width="6"/>
  <ellipse cx="500" cy="58" rx="58" ry="18" fill="#ea580c"/>
  <ellipse cx="500" cy="56" rx="34" ry="11" fill="#fde047"/>
  <!-- Balcão em L -->
  <path d="M 90 120 H 300 V 165 H 135 V 360 H 90 Z" fill="#6b3e23" stroke="#2d180a" stroke-width="5"/>
  <!-- Barris atrás do balcão -->
  <circle cx="125" cy="85" r="22" fill="#5c3419" stroke="#271509" stroke-width="4"/>
  <circle cx="175" cy="85" r="22" fill="#5c3419" stroke="#271509" stroke-width="4"/>
  <circle cx="225" cy="85" r="22" fill="#5c3419" stroke="#271509" stroke-width="4"/>
  <!-- Mesas e bancos -->
  <g fill="#78472a" stroke="#2e190c" stroke-width="4">
    <circle cx="420" cy="330" r="44"/>
    <circle cx="580" cy="330" r="44"/>
    <rect x="730" y="130" width="150" height="75" rx="10"/>
    <rect x="730" y="510" width="150" height="75" rx="10"/>
    <rect x="130" y="510" width="140" height="75" rx="10"/>
  </g>
  <!-- Porta sul -->
  <rect x="445" y="705" width="110" height="22" fill="#854d27" stroke="#f59e0b" stroke-width="3"/>
  <rect width="1000" height="750" fill="url(#fireGlow)"/>
</svg>
`

const DUNGEON_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 800">
  <defs>
    <pattern id="tiles" width="50" height="50" patternUnits="userSpaceOnUse">
      <rect width="50" height="50" fill="#2d333b"/>
      <rect x="2" y="2" width="46" height="46" fill="#373e47" rx="3"/>
    </pattern>
    <radialGradient id="torch" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#fb923c" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#fb923c" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1100" height="800" fill="#14171c"/>
  <!-- Corredor oeste -> salão central -> câmara leste -->
  <rect x="50" y="300" width="250" height="200" fill="url(#tiles)" stroke="#545d68" stroke-width="10"/>
  <rect x="290" y="100" width="520" height="600" fill="url(#tiles)" stroke="#545d68" stroke-width="12"/>
  <rect x="800" y="250" width="250" height="300" fill="url(#tiles)" stroke="#545d68" stroke-width="10"/>
  <!-- Fosso escuro -->
  <rect x="460" y="280" width="180" height="240" rx="14" fill="#090b0e" stroke="#4b5563" stroke-width="6"/>
  <!-- Ponte sobre o fosso -->
  <rect x="445" y="365" width="210" height="70" fill="#5c3a21" stroke="#2c1a0e" stroke-width="4"/>
  <!-- Pilares -->
  <g fill="#52525b" stroke="#18181b" stroke-width="5">
    <circle cx="360" cy="180" r="24"/>
    <circle cx="740" cy="180" r="24"/>
    <circle cx="360" cy="620" r="24"/>
    <circle cx="740" cy="620" r="24"/>
  </g>
  <!-- Baú do tesouro -->
  <rect x="935" y="370" width="55" height="60" rx="6" fill="#92400e" stroke="#facc15" stroke-width="4"/>
  <!-- Brilho de tochas -->
  <circle cx="310" cy="120" r="140" fill="url(#torch)"/>
  <circle cx="790" cy="120" r="140" fill="url(#torch)"/>
  <circle cx="310" cy="680" r="140" fill="url(#torch)"/>
  <circle cx="790" cy="680" r="140" fill="url(#torch)"/>
</svg>
`

const FOREST_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800">
  <defs>
    <radialGradient id="campGlow" cx="52%" cy="48%" r="28%">
      <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.45"/>
      <stop offset="100%" stop-color="#fbbf24" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="800" fill="#1e3f20"/>
  <!-- Clareira -->
  <ellipse cx="600" cy="400" rx="490" ry="320" fill="#2d5a27"/>
  <!-- Trilha de terra -->
  <path d="M 0 430 Q 320 350 600 410 T 1200 370" fill="none" stroke="#8b6b4a" stroke-width="85" stroke-linecap="round"/>
  <!-- Riacho -->
  <path d="M 860 0 Q 790 260 880 430 T 830 800" fill="none" stroke="#0284c7" stroke-width="72"/>
  <path d="M 860 0 Q 790 260 880 430 T 830 800" fill="none" stroke="#38bdf8" stroke-width="26" opacity="0.5"/>
  <!-- Ponte de madeira -->
  <rect x="800" y="345" width="140" height="75" rx="6" fill="#6b4423" stroke="#3b2311" stroke-width="5"/>
  <!-- Fogueira e troncos -->
  <rect x="555" y="255" width="110" height="22" rx="8" fill="#5c3a21"/>
  <rect x="510" y="300" width="22" height="95" rx="8" fill="#5c3a21"/>
  <circle cx="610" cy="330" r="22" fill="#ea580c" stroke="#57534e" stroke-width="6"/>
  <circle cx="610" cy="330" r="11" fill="#fef08a"/>
  <rect width="1200" height="800" fill="url(#campGlow)"/>
  <!-- Copas de árvores -->
  <g fill="#143316" stroke="#0d230e" stroke-width="6">
    <circle cx="130" cy="120" r="75"/>
    <circle cx="240" cy="95" r="58"/>
    <circle cx="120" cy="670" r="82"/>
    <circle cx="380" cy="700" r="65"/>
    <circle cx="1060" cy="130" r="85"/>
    <circle cx="1080" cy="660" r="80"/>
    <circle cx="640" cy="95" r="62"/>
  </g>
</svg>
`

const CRYPT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 750">
  <defs>
    <radialGradient id="arcane" cx="50%" cy="50%" r="32%">
      <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.45"/>
      <stop offset="65%" stop-color="#6366f1" stop-opacity="0.15"/>
      <stop offset="100%" stop-color="#0f172a" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1000" height="750" fill="#0b0f19"/>
  <rect x="60" y="55" width="880" height="640" rx="12" fill="#182032" stroke="#334155" stroke-width="12"/>
  <!-- Círculo rúnico central -->
  <circle cx="500" cy="375" r="145" fill="none" stroke="#38bdf8" stroke-width="4" opacity="0.75"/>
  <circle cx="500" cy="375" r="115" fill="none" stroke="#818cf8" stroke-width="2" stroke-dasharray="12 8"/>
  <polygon points="500,245 612,440 388,440" fill="none" stroke="#38bdf8" stroke-width="2.5" opacity="0.6"/>
  <polygon points="500,505 612,310 388,310" fill="none" stroke="#38bdf8" stroke-width="2.5" opacity="0.6"/>
  <!-- Altar leste -->
  <rect x="780" y="315" width="90" height="120" rx="8" fill="#312e81" stroke="#a5b4fc" stroke-width="4"/>
  <!-- Sarcófagos norte e sul -->
  <g fill="#334155" stroke="#0f172a" stroke-width="5">
    <rect x="160" y="95" width="120" height="62" rx="8"/>
    <rect x="340" y="95" width="120" height="62" rx="8"/>
    <rect x="160" y="593" width="120" height="62" rx="8"/>
    <rect x="340" y="593" width="120" height="62" rx="8"/>
  </g>
  <!-- Pilares -->
  <g fill="#475569" stroke="#94a3b8" stroke-width="3">
    <circle cx="260" cy="245" r="22"/>
    <circle cx="260" cy="505" r="22"/>
    <circle cx="700" cy="245" r="22"/>
    <circle cx="700" cy="505" r="22"/>
  </g>
  <rect width="1000" height="750" fill="url(#arcane)"/>
</svg>
`

const MANOR_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 800">
  <rect width="1100" height="800" fill="#1a1412"/>
  <!-- Piso geral de madeira escura -->
  <rect x="50" y="50" width="1000" height="700" fill="#3b281e" stroke="#856548" stroke-width="12"/>
  <!-- Paredes internas dividindo Biblioteca (esq), Hall (centro) e Escritório (dir) -->
  <line x1="400" y1="50" x2="400" y2="330" stroke="#856548" stroke-width="12"/>
  <line x1="400" y1="440" x2="400" y2="750" stroke="#856548" stroke-width="12"/>
  <line x1="720" y1="50" x2="720" y2="480" stroke="#856548" stroke-width="12"/>
  <line x1="720" y1="590" x2="720" y2="750" stroke="#856548" stroke-width="12"/>
  <!-- Tapetes -->
  <rect x="455" y="160" width="210" height="480" rx="8" fill="#1e3a3a" stroke="#d4af37" stroke-width="4"/>
  <rect x="115" y="200" width="210" height="360" rx="8" fill="#4c1d24" stroke="#d4af37" stroke-width="4"/>
  <!-- Estantes de livros na biblioteca -->
  <g fill="#5c3419" stroke="#241307" stroke-width="4">
    <rect x="65" y="70" width="315" height="34"/>
    <rect x="65" y="695" width="315" height="34"/>
    <rect x="65" y="120" width="34" height="550"/>
  </g>
  <!-- Escrivaninha no escritório ocultista -->
  <rect x="820" y="210" width="140" height="80" rx="6" fill="#6b3e23" stroke="#241307" stroke-width="4"/>
  <circle cx="855" cy="245" r="8" fill="#fef08a"/>
  <rect x="830" y="232" width="38" height="28" fill="#e7e5e4"/>
</svg>
`

const PARCHMENT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 750">
  <defs>
    <radialGradient id="parch" cx="50%" cy="50%" r="65%">
      <stop offset="0%" stop-color="#f5ead4"/>
      <stop offset="75%" stop-color="#e4cfa8"/>
      <stop offset="100%" stop-color="#c4a675"/>
    </radialGradient>
  </defs>
  <rect width="1000" height="750" fill="url(#parch)"/>
  <rect x="24" y="24" width="952" height="702" fill="none" stroke="#7c5e37" stroke-width="4"/>
  <rect x="34" y="34" width="932" height="682" fill="none" stroke="#7c5e37" stroke-width="1.5" stroke-dasharray="10 6"/>
  <!-- Rosa dos ventos sutil -->
  <g transform="translate(900, 650)" opacity="0.35" stroke="#5c4222" fill="#7c5e37">
    <circle cx="0" cy="0" r="38" fill="none" stroke-width="2"/>
    <polygon points="0,-46 9,-9 0,0 -9,-9"/>
    <polygon points="0,46 9,9 0,0 -9,9" fill="none"/>
    <polygon points="-46,0 -9,-9 0,0 -9,9" fill="none"/>
    <polygon points="46,0 9,-9 0,0 9,9" fill="none"/>
  </g>
</svg>
`

const SHIP_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 700">
  <rect width="1200" height="700" fill="#0369a1"/>
  <path d="M 0 120 Q 150 90 300 120 T 600 120 T 900 120 T 1200 120" fill="none" stroke="#38bdf8" stroke-width="4" opacity="0.35"/>
  <path d="M 0 580 Q 150 550 300 580 T 600 580 T 900 580 T 1200 580" fill="none" stroke="#38bdf8" stroke-width="4" opacity="0.35"/>
  <!-- Casco do navio -->
  <path d="M 140 350 Q 240 165 520 165 H 920 L 1030 225 V 475 L 920 535 H 520 Q 240 535 140 350 Z" fill="#6b3e23" stroke="#2d180a" stroke-width="14"/>
  <!-- Tábuas internas -->
  <line x1="260" y1="260" x2="960" y2="260" stroke="#4a2815" stroke-width="3"/>
  <line x1="220" y1="350" x2="980" y2="350" stroke="#4a2815" stroke-width="3"/>
  <line x1="260" y1="440" x2="960" y2="440" stroke="#4a2815" stroke-width="3"/>
  <!-- Castelo da popa -->
  <rect x="850" y="195" width="160" height="310" rx="8" fill="#7c4a2b" stroke="#2d180a" stroke-width="6"/>
  <!-- Mastros e leme -->
  <circle cx="420" cy="350" r="24" fill="#3f2312" stroke="#f59e0b" stroke-width="4"/>
  <circle cx="690" cy="350" r="28" fill="#3f2312" stroke="#f59e0b" stroke-width="4"/>
  <circle cx="965" cy="350" r="18" fill="#271509" stroke="#d97706" stroke-width="4"/>
  <!-- Canhões -->
  <g fill="#1f2937" stroke="#090d16" stroke-width="3">
    <rect x="470" y="148" width="26" height="42" rx="4"/>
    <rect x="610" y="148" width="26" height="42" rx="4"/>
    <rect x="750" y="148" width="26" height="42" rx="4"/>
    <rect x="470" y="510" width="26" height="42" rx="4"/>
    <rect x="610" y="510" width="26" height="42" rx="4"/>
    <rect x="750" y="510" width="26" height="42" rx="4"/>
  </g>
</svg>
`

const ARENA_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 800">
  <rect width="1000" height="800" fill="#292524"/>
  <!-- Arquibancada -->
  <ellipse cx="500" cy="400" rx="470" ry="370" fill="#57534e" stroke="#a8a29e" stroke-width="8"/>
  <ellipse cx="500" cy="400" rx="410" ry="315" fill="#44403c" stroke="#78716c" stroke-width="6"/>
  <!-- Areia da arena -->
  <ellipse cx="500" cy="400" rx="345" ry="260" fill="#d6b376" stroke="#78350f" stroke-width="10"/>
  <!-- Portões -->
  <rect x="135" y="355" width="40" height="90" fill="#27272a" stroke="#f59e0b" stroke-width="4"/>
  <rect x="825" y="355" width="40" height="90" fill="#27272a" stroke="#f59e0b" stroke-width="4"/>
  <!-- Pilares de cobertura -->
  <g fill="#78716c" stroke="#292524" stroke-width="5">
    <circle cx="365" cy="285" r="22"/>
    <circle cx="635" cy="285" r="22"/>
    <circle cx="365" cy="515" r="22"/>
    <circle cx="635" cy="515" r="22"/>
  </g>
</svg>
`

const VILLAGE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1100 800">
  <rect width="1100" height="800" fill="#3f6212"/>
  <!-- Estradas de pedra -->
  <rect x="470" y="0" width="160" height="800" fill="#6b7280"/>
  <rect x="0" y="325" width="1100" height="150" fill="#6b7280"/>
  <circle cx="550" cy="400" r="175" fill="#9ca3af" stroke="#4b5563" stroke-width="8"/>
  <!-- Fonte central -->
  <circle cx="550" cy="400" r="56" fill="#0284c7" stroke="#e5e7eb" stroke-width="8"/>
  <circle cx="550" cy="400" r="20" fill="#7dd3fc"/>
  <!-- Casas e telhados -->
  <rect x="75" y="75" width="290" height="180" rx="8" fill="#7c2d12" stroke="#292524" stroke-width="8"/>
  <rect x="740" y="80" width="280" height="175" rx="8" fill="#713f12" stroke="#292524" stroke-width="8"/>
  <rect x="85" y="545" width="260" height="185" rx="8" fill="#7f1d1d" stroke="#292524" stroke-width="8"/>
  <!-- Tendas do mercado -->
  <rect x="735" y="535" width="110" height="75" rx="6" fill="#dc2626" stroke="#fef08a" stroke-width="4"/>
  <rect x="875" y="535" width="110" height="75" rx="6" fill="#2563eb" stroke="#fef08a" stroke-width="4"/>
</svg>
`

const LAB_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 750">
  <rect width="1000" height="750" fill="#0f172a"/>
  <rect x="45" y="45" width="910" height="660" rx="10" fill="#1e293b" stroke="#475569" stroke-width="12"/>
  <!-- Círculo de invocação -->
  <circle cx="500" cy="375" r="130" fill="none" stroke="#a855f7" stroke-width="4"/>
  <circle cx="500" cy="375" r="95" fill="none" stroke="#22d3ee" stroke-width="2" stroke-dasharray="10 6"/>
  <!-- Bancadas de alquimia -->
  <rect x="95" y="95" width="240" height="65" rx="6" fill="#5c3419" stroke="#0f172a" stroke-width="5"/>
  <circle cx="150" cy="127" r="14" fill="#10b981"/>
  <circle cx="195" cy="127" r="11" fill="#ec4899"/>
  <rect x="665" y="95" width="240" height="65" rx="6" fill="#5c3419" stroke="#0f172a" stroke-width="5"/>
  <!-- Caldeirão -->
  <circle cx="820" cy="560" r="40" fill="#334155" stroke="#090d16" stroke-width="6"/>
  <circle cx="820" cy="560" r="24" fill="#22c55e" opacity="0.85"/>
</svg>
`

export const MAPAS_PRESETS: MapaPreset[] = [
  {
    id: 'preset_tavern',
    nome: 'Taverna do Javali',
    subtitulo: 'Salão de madeira com mesas, balcão e lareira',
    defaultCols: 20,
    defaultRows: 15,
    imageUrl: svgToDataUri(TAVERN_SVG),
  },
  {
    id: 'preset_dungeon',
    nome: 'Masmorra de Pedra',
    subtitulo: 'Corredores subterrâneos, ponte sobre fosso e baú',
    defaultCols: 22,
    defaultRows: 16,
    imageUrl: svgToDataUri(DUNGEON_SVG),
  },
  {
    id: 'preset_forest',
    nome: 'Clareira na Floresta',
    subtitulo: 'Trilha, acampamento, fogueira e riacho com ponte',
    defaultCols: 24,
    defaultRows: 16,
    imageUrl: svgToDataUri(FOREST_SVG),
  },
  {
    id: 'preset_crypt',
    nome: 'Cripta Sombria',
    subtitulo: 'Círculo rúnico, sarcófagos e altar antigo',
    defaultCols: 20,
    defaultRows: 15,
    imageUrl: svgToDataUri(CRYPT_SVG),
  },
  {
    id: 'preset_manor',
    nome: 'Mansão Investigativa',
    subtitulo: 'Biblioteca, hall e escritório ocultista (D&D / CoC 7e)',
    defaultCols: 22,
    defaultRows: 16,
    imageUrl: svgToDataUri(MANOR_SVG),
  },
  {
    id: 'preset_parchment',
    nome: 'Pergaminho Tático',
    subtitulo: 'Mapa cartográfico limpo para qualquer encontro',
    defaultCols: 20,
    defaultRows: 15,
    imageUrl: svgToDataUri(PARCHMENT_SVG),
  },
  {
    id: 'preset_ship',
    nome: 'Navio Pirata',
    subtitulo: 'Convés com canhões, mastros e mar aberto',
    defaultCols: 24,
    defaultRows: 14,
    imageUrl: svgToDataUri(SHIP_SVG),
  },
  {
    id: 'preset_arena',
    nome: 'Arena de Coliseu',
    subtitulo: 'Areia de combate, arquibancadas e pilares',
    defaultCols: 20,
    defaultRows: 16,
    imageUrl: svgToDataUri(ARENA_SVG),
  },
  {
    id: 'preset_village',
    nome: 'Praça da Vila',
    subtitulo: 'Fonte central, casas e tendas de mercado',
    defaultCols: 22,
    defaultRows: 16,
    imageUrl: svgToDataUri(VILLAGE_SVG),
  },
  {
    id: 'preset_lab',
    nome: 'Laboratório Ocultista',
    subtitulo: 'Bancadas de alquimia, caldeirão e círculo arcano',
    defaultCols: 20,
    defaultRows: 15,
    imageUrl: svgToDataUri(LAB_SVG),
  },
]

export function findMapaPreset(presetId?: string | null): MapaPreset | null {
  if (!presetId) return null
  return MAPAS_PRESETS.find((p) => p.id === presetId) ?? null
}
