import { useMemo, useState } from 'react'
import {
  BookOpen,
  ChevronRight,
  Flame,
  GraduationCap,
  Search,
  Shield,
  Skull,
  Sparkles,
  Sword,
  Users,
  Zap,
} from 'lucide-react'
import {
  CompendioDetailDialog,
  type CompendioSelectedItem,
} from '@/components/compendio-detail-dialog'
import { ItemMagiaCard } from '@/components/item-magia-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  ATAQUES_PRESETS,
  CONDICOES_5E,
  ITENS_PRESETS,
  MAGIAS_PRESETS,
  MONSTROS_PRESETS,
  RECURSOS_PRESETS,
} from '@/data/compendio-5e'
import {
  CONDICOES_5E_DETALHES,
  MAESTRIAS_DETALHES,
  MAGIAS_DETALHES,
  MONSTROS_DETALHES,
} from '@/data/compendio-5e-detalhes'
import { ITENS_DETALHES, inferItemPeso } from '@/data/compendio-itens-detalhes'
import { CLASSES_5E_LISTA, CLASSES_DETALHES } from '@/data/classes-5e-detalhes'
import { RACAS_5E_LISTA, RACAS_DETALHES, SUBCLASSES_DETALHES } from '@/data/subclasses-5e-detalhes'
import { getRarityBadgeClass, type RpgIllustrationKey } from '@/data/rpg-card-illustrations'
import {
  COC_ARMAS_PRESETS,
  COC_OCUPACOES_PRESETS,
  COC_PERICIAS_PRESETS,
} from '@/data/compendio-coc7e'

function Badge({
  children,
  variant = 'secondary',
  className = '',
}: {
  children: React.ReactNode
  variant?: 'secondary' | 'outline'
  className?: string
}) {
  const base =
    variant === 'outline'
      ? 'border border-border bg-background/60 text-foreground'
      : 'bg-secondary text-secondary-foreground'
  return (
    <span
      className={`inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ${base} ${className}`}
    >
      {children}
    </span>
  )
}

function ClickableCard({
  onClick,
  children,
}: {
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group block w-full rounded-xl text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <Card className="glass animate-card-in h-full transition-all group-hover:-translate-y-0.5 group-hover:border-primary/50 group-hover:shadow-md">
        {children}
      </Card>
    </button>
  )
}

type RpgSystem = 'dnd' | 'zaman' | 'coc7e'
type DndTab = 'monstros' | 'magias' | 'itens' | 'racas' | 'classes' | 'recursos' | 'ataques' | 'condicoes'
type CocTab = 'ocupacoes' | 'armas' | 'pericias'
type WeaponSubtypeFilter = 'todas' | 'espada' | 'machado' | 'adaga' | 'arco' | 'martelo' | 'lanca'
type ArmorSubtypeFilter = 'todas' | 'leve' | 'media' | 'pesada' | 'escudo'
type MiscSubtypeFilter = 'todos' | 'anel' | 'cajado' | 'pergaminho' | 'equipamento'
type MonsterNdFilter = 'todos' | '0-1' | '2-4' | '5-10' | '11+'

function parseNdValue(nd: string): number {
  if (nd === '1/8') return 0.125
  if (nd === '1/4') return 0.25
  if (nd === '1/2') return 0.5
  const n = Number(nd)
  return Number.isNaN(n) ? 0 : n
}

const WEAPON_SUBTYPE_PATTERNS: Record<Exclude<WeaponSubtypeFilter, 'todas'>, RegExp> = {
  espada: /\b(espada\w*|rapieira\w*|cimitarra\w*|lamina\w*|montante|sabre|vingadora)\b/i,
  machado: /\b(machad\w*|alabarda\w*)\b/i,
  adaga: /\b(adaga\w*|punhal|faca\w*)\b/i,
  arco: /\b(arco\w*|besta\w*|flecha\w*|virote\w*|funda|zarabatana)\b/i,
  martelo: /\b(martelo\w*|maca\w*|clava\w*|malho\w*|mangual|bordao|bastao)\b/i,
  lanca: /\b(lanca\w*|tridente\w*|azagaia\w*|pique|glaive|dardo)\b/i,
}

const ESCOLAS_MAGIA = [
  'Abjuração',
  'Adivinhação',
  'Conjuração',
  'Encantamento',
  'Evocação',
  'Ilusão',
  'Necromancia',
  'Transmutação',
] as const

const TIPOS_MONSTRO = [
  'Besta',
  'Humanoide',
  'Dragão',
  'Morto-vivo',
  'Monstruosidade',
  'Corruptor',
  'Constructo',
  'Elemental',
  'Gigante',
] as const

const CONDICAO_ILLUSTRATION_MAP: Record<string, RpgIllustrationKey> = {
  Concentrando: 'arcano',
  Agarrado: 'lanca',
  Amedrontado: 'necromancia',
  Atordoado: 'raio',
  Caído: 'martelo',
  Cego: 'necromancia',
  Enfeitiçado: 'varinha',
  Envenenado: 'pocao',
  Exaustão: 'fogo',
  Impedido: 'escudo',
  Incapacitado: 'necromancia',
  Inconsciente: 'necromancia',
  Invisível: 'arcano',
  Paralisado: 'raio',
  Petrificado: 'armadura',
  Surdo: 'gelo',
}

const RACA_ILLUSTRATION_MAP: Record<string, RpgIllustrationKey> = {
  Aasimar: 'cura',
  Anão: 'martelo',
  Draconato: 'fogo',
  Elfo: 'arco',
  Gnomo: 'varinha',
  Golias: 'machado',
  Halfling: 'adaga',
  Humano: 'espada',
  'Meio-Elfo': 'lanca',
  'Meio-Orc': 'machado',
  Orc: 'machado',
  Tiefling: 'necromancia',
}

const RACA_PIXEL_ICON_MAP: Record<string, string> = {
  Aasimar: '/pixel-creator/races/race_aasimar.png',
  Anão: '/pixel-creator/races/race_dwarf.png',
  Draconato: '/pixel-creator/races/race_dragonborn.png',
  Elfo: '/pixel-creator/races/race_elf.png',
  Gnomo: '/pixel-creator/races/race_gnome.png',
  Golias: '/pixel-creator/races/race_goliath.png',
  Halfling: '/pixel-creator/races/race_halfling.png',
  Humano: '/pixel-creator/races/race_human.png',
  'Meio-Elfo': '/pixel-creator/races/race_half_elf.png',
  'Meio-Orc': '/pixel-creator/races/race_half_orc.png',
  Orc: '/pixel-creator/races/race_orc.png',
  Tiefling: '/pixel-creator/races/race_tiefling.png',
}

const PAGE_SIZE = 48

export function CompendioPage() {
  const [system, setSystem] = useState<RpgSystem>('dnd')
  const [dndTab, setDndTab] = useState<DndTab>('monstros')
  const [cocTab, setCocTab] = useState<CocTab>('ocupacoes')
  const [query, setQuery] = useState('')
  const [nivelFilter, setNivelFilter] = useState<string>('todos')
  const [escolaFilter, setEscolaFilter] = useState<string>('todas')
  const [monsterNdFilter, setMonsterNdFilter] = useState<MonsterNdFilter>('todos')
  const [monsterTipoFilter, setMonsterTipoFilter] = useState<string>('todos')
  const [recursoDescansoFilter, setRecursoDescansoFilter] = useState<string>('todos')
  const [ataqueTipoFilter, setAtaqueTipoFilter] = useState<'todos' | 'corpo' | 'distancia' | 'magia'>('todos')
  const [racaViewMode, setRacaViewMode] = useState<'racas' | 'habilidades'>('racas')
  const [racaTamanhoFilter, setRacaTamanhoFilter] = useState<'todos' | 'Médio' | 'Pequeno'>('todos')
  const [classeViewMode, setClasseViewMode] = useState<'classes' | 'subclasses' | 'habilidades'>('classes')
  const [classeFilter, setClasseFilter] = useState<string>('todas')
  const [habilidadeOrigemFilter, setHabilidadeOrigemFilter] = useState<'todas' | 'classe' | 'subclasse'>('todas')
  const [cocPericiaFilter, setCocPericiaFilter] = useState<'todas' | 'comum' | 'incomum' | 'moderna'>('todas')
  const [cocArmaFilter, setCocArmaFilter] = useState<'todas' | 'branca' | 'fogo'>('todas')
  const [tipoItemFilter, setTipoItemFilter] = useState<string>('todos')
  const [weaponSubtypeFilter, setWeaponSubtypeFilter] = useState<WeaponSubtypeFilter>('todas')
  const [armorSubtypeFilter, setArmorSubtypeFilter] = useState<ArmorSubtypeFilter>('todas')
  const [miscSubtypeFilter, setMiscSubtypeFilter] = useState<MiscSubtypeFilter>('todos')
  const [fonteFilter, setFonteFilter] = useState<string>('todos')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [selected, setSelected] = useState<CompendioSelectedItem | null>(null)

  const q = query.trim().toLowerCase()

  const monstros = useMemo(
    () =>
      MONSTROS_PRESETS.filter((m) => {
        if (monsterNdFilter !== 'todos') {
          const val = parseNdValue(m.nd)
          if (monsterNdFilter === '0-1' && val > 1) return false
          if (monsterNdFilter === '2-4' && (val < 2 || val > 4)) return false
          if (monsterNdFilter === '5-10' && (val < 5 || val > 10)) return false
          if (monsterNdFilter === '11+' && val < 11) return false
        }
        if (monsterTipoFilter !== 'todos') {
          if (!(m.tipo ?? '').toLowerCase().includes(monsterTipoFilter.toLowerCase())) return false
        }
        return (
          !q ||
          m.nome.toLowerCase().includes(q) ||
          (m.tipo ?? '').toLowerCase().includes(q) ||
          m.nd.toLowerCase().includes(q)
        )
      }),
    [q, monsterNdFilter, monsterTipoFilter],
  )

  const magias = useMemo(
    () =>
      MAGIAS_PRESETS.filter((mg) => {
        if (nivelFilter !== 'todos' && String(mg.nivel) !== nivelFilter) return false
        if (escolaFilter !== 'todas' && mg.escola !== escolaFilter) return false
        if (!q) return true
        return (
          mg.nome.toLowerCase().includes(q) ||
          mg.escola.toLowerCase().includes(q) ||
          (mg.classes ?? '').toLowerCase().includes(q)
        )
      }),
    [q, nivelFilter, escolaFilter],
  )

  const dndItens = useMemo(
    () =>
      ITENS_PRESETS.filter((it) => {
        if ((it.fonte ?? '') === "Zaman's Guide") return false
        if (tipoItemFilter !== 'todos' && it.tipo !== tipoItemFilter) return false
        const normalized = `${it.nome} ${it.detalhes ?? ''}`
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
        if (tipoItemFilter === 'Arma' && weaponSubtypeFilter !== 'todas') {
          if (!WEAPON_SUBTYPE_PATTERNS[weaponSubtypeFilter].test(normalized)) return false
        }
        if (tipoItemFilter === 'Armadura' && armorSubtypeFilter !== 'todas') {
          if (armorSubtypeFilter === 'leve' && !/\bleve\b/i.test(normalized)) return false
          if (armorSubtypeFilter === 'media' && !/\bmedia\b/i.test(normalized)) return false
          if (armorSubtypeFilter === 'pesada' && !/\bpesada\b/i.test(normalized)) return false
          if (armorSubtypeFilter === 'escudo' && !/\bescudo\b/i.test(normalized)) return false
        }
        if (tipoItemFilter === 'Item' && miscSubtypeFilter !== 'todos') {
          if (miscSubtypeFilter === 'anel' && !/\b(anel|aneis|amuleto)\b/i.test(normalized)) return false
          if (miscSubtypeFilter === 'cajado' && !/\b(cajado|varinha|bastao|cetro|orbe)\b/i.test(normalized)) return false
          if (miscSubtypeFilter === 'pergaminho' && !/\b(pergaminho|tomo|livro)\b/i.test(normalized)) return false
          if (
            miscSubtypeFilter === 'equipamento' &&
            /\b(anel|aneis|amuleto|cajado|varinha|bastao|cetro|orbe|pergaminho|tomo|livro)\b/i.test(normalized)
          ) {
            return false
          }
        }
        if (fonteFilter !== 'todos' && (it.fonte ?? '') !== fonteFilter) return false
        if (!q) return true
        return (
          it.nome.toLowerCase().includes(q) ||
          (it.detalhes ?? '').toLowerCase().includes(q) ||
          (it.raridade ?? '').toLowerCase().includes(q)
        )
      }),
    [q, tipoItemFilter, weaponSubtypeFilter, armorSubtypeFilter, miscSubtypeFilter, fonteFilter],
  )

  const dndRecursos = useMemo(
    () =>
      RECURSOS_PRESETS.filter((r) => {
        if ((r.fonte ?? '') === "Zaman's Guide") return false
        if (recursoDescansoFilter !== 'todos' && r.descanso !== recursoDescansoFilter) return false
        return (
          !q ||
          r.nome.toLowerCase().includes(q) ||
          (r.classe ?? '').toLowerCase().includes(q)
        )
      }),
    [q, recursoDescansoFilter],
  )

  const dndAtaques = useMemo(
    () =>
      ATAQUES_PRESETS.filter((a) => {
        if ((a.fonte ?? '') === "Zaman's Guide") return false
        const isMagia = a.maestria === 'Magia' || /truque/i.test(a.nome)
        const isDistancia = /\b(arco|besta|funda|zarabatana|azagaia|dardo)\b/i.test(a.nome)
        if (ataqueTipoFilter === 'magia' && !isMagia) return false
        if (ataqueTipoFilter === 'distancia' && !isDistancia) return false
        if (ataqueTipoFilter === 'corpo' && (isMagia || isDistancia)) return false
        return (
          !q ||
          a.nome.toLowerCase().includes(q) ||
          (a.maestria ?? '').toLowerCase().includes(q)
        )
      }),
    [q, ataqueTipoFilter],
  )

  const condicoes = useMemo(
    () => CONDICOES_5E.filter((c) => !q || c.toLowerCase().includes(q)),
    [q],
  )

  const racasList = useMemo(
    () =>
      RACAS_5E_LISTA.map((nome) => RACAS_DETALHES[nome]).filter((r) => {
        if (racaTamanhoFilter !== 'todos' && !r.tamanho.includes(racaTamanhoFilter)) return false
        return (
          !q ||
          r.nome.toLowerCase().includes(q) ||
          r.resumo.toLowerCase().includes(q) ||
          r.tracos.some((t) => t.toLowerCase().includes(q))
        )
      }),
    [q, racaTamanhoFilter],
  )

  const racaHabilidades = useMemo(
    () =>
      RACAS_5E_LISTA.flatMap((nome) => {
        const r = RACAS_DETALHES[nome]
        return r.tracos.map((traco) => ({
          id: `${r.nome}:${traco}`,
          raca: r.nome,
          nome: traco.replace(/\s*\([^)]*\)\s*$/, ''),
          origem: `Raça: ${r.nome}`,
          descricao: `${traco} — Traço racial de ${r.nome} (${r.tamanho}, desl. ${r.deslocamento}).`,
          ilustracao: RACA_ILLUSTRATION_MAP[r.nome] ?? 'arcano',
        }))
      }).filter(
        (h) =>
          !q ||
          h.nome.toLowerCase().includes(q) ||
          h.raca.toLowerCase().includes(q) ||
          h.descricao.toLowerCase().includes(q),
      ),
    [q],
  )

  const classesList = useMemo(
    () =>
      CLASSES_5E_LISTA.map((nome) => CLASSES_DETALHES[nome]).filter(
        (c) =>
          !q ||
          c.nome.toLowerCase().includes(q) ||
          c.resumo.toLowerCase().includes(q) ||
          c.atributoPrincipal.toLowerCase().includes(q),
      ),
    [q],
  )

  const subclassesList = useMemo(
    () =>
      Object.values(SUBCLASSES_DETALHES).filter((s) => {
        if (classeFilter !== 'todas' && s.classe !== classeFilter) return false
        return (
          !q ||
          s.nome.toLowerCase().includes(q) ||
          s.classe.toLowerCase().includes(q) ||
          s.papel.toLowerCase().includes(q) ||
          s.resumo.toLowerCase().includes(q)
        )
      }),
    [q, classeFilter],
  )

  const classeESubclasseHabilidades = useMemo(() => {
    const classAbilities = CLASSES_5E_LISTA.flatMap((nome) => {
      const c = CLASSES_DETALHES[nome]
      return c.habilidades.map((h) => ({
        id: `classe:${c.nome}:${h.nome}`,
        nome: h.nome,
        classe: c.nome,
        origemTipo: 'classe' as const,
        origem: `Classe: ${c.nome}`,
        nivel: h.nivel,
        descricao: h.descricao,
        ilustracao: c.ilustracao,
      }))
    })
    const subAbilities = Object.values(SUBCLASSES_DETALHES).flatMap((s) => {
      const cls = CLASSES_DETALHES[s.classe]
      return s.habilidades.map((h) => ({
        id: `sub:${s.nome}:${h.nome}`,
        nome: h.nome,
        classe: s.classe,
        origemTipo: 'subclasse' as const,
        origem: `Subclasse: ${s.nome} (${s.classe})`,
        nivel: h.nivel,
        descricao: h.descricao,
        ilustracao: cls?.ilustracao ?? 'arcano',
      }))
    })
    return [...classAbilities, ...subAbilities].filter((h) => {
      if (classeFilter !== 'todas' && h.classe !== classeFilter) return false
      if (habilidadeOrigemFilter !== 'todas' && h.origemTipo !== habilidadeOrigemFilter) return false
      return (
        !q ||
        h.nome.toLowerCase().includes(q) ||
        h.origem.toLowerCase().includes(q) ||
        h.descricao.toLowerCase().includes(q)
      )
    })
  }, [q, classeFilter, habilidadeOrigemFilter])

  const zamanItens = useMemo(
    () =>
      ITENS_PRESETS.filter(
        (it) =>
          it.fonte === "Zaman's Guide" &&
          (!q ||
            it.nome.toLowerCase().includes(q) ||
            (it.detalhes ?? '').toLowerCase().includes(q)),
      ),
    [q],
  )

  const zamanAtaques = useMemo(
    () =>
      ATAQUES_PRESETS.filter(
        (a) =>
          a.fonte === "Zaman's Guide" &&
          (!q || a.nome.toLowerCase().includes(q) || (a.maestria ?? '').toLowerCase().includes(q)),
      ),
    [q],
  )

  const zamanRecursos = useMemo(
    () =>
      RECURSOS_PRESETS.filter(
        (r) =>
          r.fonte === "Zaman's Guide" &&
          (!q || r.nome.toLowerCase().includes(q)),
      ),
    [q],
  )

  function switchSystem(next: RpgSystem) {
    setSystem(next)
    setLimit(PAGE_SIZE)
  }

  function switchDndTab(next: DndTab) {
    setDndTab(next)
    setLimit(PAGE_SIZE)
  }

  return (
    <main className="mx-auto max-w-6xl space-y-4 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold">
            <BookOpen className="h-6 w-6 text-primary" />
            Compêndio de RPGs
          </h1>
          <p className="text-xs text-muted-foreground">
            D&amp;D 5e / 5.5 (2024) · Zaman&apos;s Guide · Chamado de Cthulhu 7e
          </p>
        </div>
      </div>
        {/* Seletor principal por Sistema / Livro */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Card
            role="button"
            tabIndex={0}
            className={`glass cursor-pointer transition-all ${
              system === 'dnd' ? 'border-primary ring-2 ring-primary/25' : 'opacity-80 hover:opacity-100'
            }`}
            onClick={() => switchSystem('dnd')}
            onKeyDown={(e) => e.key === 'Enter' && switchSystem('dnd')}
          >
            <CardHeader className="py-3">
              <CardTitle className="text-sm font-bold">D&amp;D 5e &amp; 5.5 (2024)</CardTitle>
              <p className="text-xs text-muted-foreground">
                Manual dos Monstros · Guia do Mestre · PHB 2024
              </p>
            </CardHeader>
          </Card>

          <Card
            role="button"
            tabIndex={0}
            className={`glass cursor-pointer transition-all ${
              system === 'coc7e' ? 'border-primary ring-2 ring-primary/25' : 'opacity-80 hover:opacity-100'
            }`}
            onClick={() => switchSystem('coc7e')}
            onKeyDown={(e) => e.key === 'Enter' && switchSystem('coc7e')}
          >
            <CardHeader className="py-3">
              <CardTitle className="text-sm font-bold">Chamado de Cthulhu 7e</CardTitle>
              <p className="text-xs text-muted-foreground">
                Livro do Investigador ({COC_OCUPACOES_PRESETS.length} ocupações · {COC_PERICIAS_PRESETS.length} perícias)
              </p>
            </CardHeader>
          </Card>

          <Card
            role="button"
            tabIndex={0}
            className={`glass cursor-pointer transition-all ${
              system === 'zaman' ? 'border-primary ring-2 ring-primary/25' : 'opacity-80 hover:opacity-100'
            }`}
            onClick={() => switchSystem('zaman')}
            onKeyDown={(e) => e.key === 'Enter' && switchSystem('zaman')}
          >
            <CardHeader className="py-3">
              <CardTitle className="text-sm font-bold">Zaman&apos;s Guide (Gunner)</CardTitle>
              <p className="text-xs text-muted-foreground">
                Armas de fogo, munições mágicas &amp; Timestopper
              </p>
            </CardHeader>
          </Card>
        </div>

        {/* Sub-abas por Sistema */}
        {system === 'dnd' && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={dndTab === 'monstros' ? 'default' : 'outline'} onClick={() => switchDndTab('monstros')}>
              <Skull className="mr-1.5 h-4 w-4" />
              Monstros ({MONSTROS_PRESETS.length})
            </Button>
            <Button size="sm" variant={dndTab === 'magias' ? 'default' : 'outline'} onClick={() => switchDndTab('magias')}>
              <Sparkles className="mr-1.5 h-4 w-4" />
              Magias ({MAGIAS_PRESETS.length})
            </Button>
            <Button size="sm" variant={dndTab === 'itens' ? 'default' : 'outline'} onClick={() => switchDndTab('itens')}>
              <Shield className="mr-1.5 h-4 w-4" />
              Itens &amp; Armas ({dndItens.length})
            </Button>
            <Button size="sm" variant={dndTab === 'racas' ? 'default' : 'outline'} onClick={() => switchDndTab('racas')}>
              <Users className="mr-1.5 h-4 w-4" />
              Raças ({RACAS_5E_LISTA.length})
            </Button>
            <Button size="sm" variant={dndTab === 'classes' ? 'default' : 'outline'} onClick={() => switchDndTab('classes')}>
              <GraduationCap className="mr-1.5 h-4 w-4" />
              Classes &amp; Subclasses ({CLASSES_5E_LISTA.length})
            </Button>
            <Button size="sm" variant={dndTab === 'recursos' ? 'default' : 'outline'} onClick={() => switchDndTab('recursos')}>
              <Zap className="mr-1.5 h-4 w-4" />
              Recursos ({dndRecursos.length})
            </Button>
            <Button size="sm" variant={dndTab === 'ataques' ? 'default' : 'outline'} onClick={() => switchDndTab('ataques')}>
              <Sword className="mr-1.5 h-4 w-4" />
              Ataques ({dndAtaques.length})
            </Button>
            <Button size="sm" variant={dndTab === 'condicoes' ? 'default' : 'outline'} onClick={() => switchDndTab('condicoes')}>
              <Flame className="mr-1.5 h-4 w-4" />
              Condições ({CONDICOES_5E.length})
            </Button>
          </div>
        )}

        {system === 'coc7e' && (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant={cocTab === 'ocupacoes' ? 'default' : 'outline'} onClick={() => setCocTab('ocupacoes')}>
              Ocupações ({COC_OCUPACOES_PRESETS.length})
            </Button>
            <Button size="sm" variant={cocTab === 'pericias' ? 'default' : 'outline'} onClick={() => setCocTab('pericias')}>
              Perícias ({COC_PERICIAS_PRESETS.length})
            </Button>
            <Button size="sm" variant={cocTab === 'armas' ? 'default' : 'outline'} onClick={() => setCocTab('armas')}>
              Armas 1920s / Moderna ({COC_ARMAS_PRESETS.length})
            </Button>
          </div>
        )}

        <Card className="glass">
          <CardContent className="flex flex-col gap-3 pt-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative min-w-[220px] flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  aria-label="Buscar no compêndio"
                  className="pl-8"
                  placeholder="Buscar neste livro/sistema..."
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value)
                    setLimit(PAGE_SIZE)
                  }}
                />
              </div>

            </div>

            {system === 'dnd' && dndTab === 'monstros' && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por Nível de Desafio">
                  {(
                    [
                      ['todos', 'Todos os NDs'],
                      ['0-1', 'ND 0–1'],
                      ['2-4', 'ND 2–4'],
                      ['5-10', 'ND 5–10'],
                      ['11+', 'ND 11+'],
                    ] as const
                  ).map(([value, label]) => (
                    <Button
                      key={value}
                      size="sm"
                      variant={monsterNdFilter === value ? 'default' : 'outline'}
                      onClick={() => {
                        setMonsterNdFilter(value)
                        setLimit(PAGE_SIZE)
                      }}
                    >
                      {label}
                    </Button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por tipo de criatura">
                  <Button
                    size="sm"
                    variant={monsterTipoFilter === 'todos' ? 'default' : 'outline'}
                    onClick={() => {
                      setMonsterTipoFilter('todos')
                      setLimit(PAGE_SIZE)
                    }}
                  >
                    Todos os tipos
                  </Button>
                  {TIPOS_MONSTRO.map((tipo) => (
                    <Button
                      key={tipo}
                      size="sm"
                      variant={monsterTipoFilter === tipo ? 'default' : 'outline'}
                      onClick={() => {
                        setMonsterTipoFilter(tipo)
                        setLimit(PAGE_SIZE)
                      }}
                    >
                      {tipo}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {system === 'dnd' && dndTab === 'magias' && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por círculo">
                  <Button
                    size="sm"
                    variant={nivelFilter === 'todos' ? 'default' : 'outline'}
                    onClick={() => {
                      setNivelFilter('todos')
                      setLimit(PAGE_SIZE)
                    }}
                  >
                    Todos os círculos
                  </Button>
                  <Button
                    size="sm"
                    variant={nivelFilter === '0' ? 'default' : 'outline'}
                    onClick={() => {
                      setNivelFilter('0')
                      setLimit(PAGE_SIZE)
                    }}
                  >
                    Truques
                  </Button>
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                    <Button
                      key={n}
                      size="sm"
                      variant={nivelFilter === String(n) ? 'default' : 'outline'}
                      onClick={() => {
                        setNivelFilter(String(n))
                        setLimit(PAGE_SIZE)
                      }}
                    >
                      {n}º
                    </Button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por escola de magia">
                  <Button
                    size="sm"
                    variant={escolaFilter === 'todas' ? 'default' : 'outline'}
                    onClick={() => {
                      setEscolaFilter('todas')
                      setLimit(PAGE_SIZE)
                    }}
                  >
                    Todas as escolas
                  </Button>
                  {ESCOLAS_MAGIA.map((esc) => (
                    <Button
                      key={esc}
                      size="sm"
                      variant={escolaFilter === esc ? 'default' : 'outline'}
                      onClick={() => {
                        setEscolaFilter(esc)
                        setLimit(PAGE_SIZE)
                      }}
                    >
                      {esc}
                    </Button>
                  ))}
                </div>
              </div>
            )}

            {system === 'dnd' && dndTab === 'recursos' && (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por descanso">
                {(
                  [
                    ['todos', 'Todos os descansos'],
                    ['CURTO', 'Descanso Curto'],
                    ['LONGO', 'Descanso Longo'],
                  ] as const
                ).map(([value, label]) => (
                  <Button
                    key={value}
                    size="sm"
                    variant={recursoDescansoFilter === value ? 'default' : 'outline'}
                    onClick={() => setRecursoDescansoFilter(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            )}

            {system === 'dnd' && dndTab === 'ataques' && (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por tipo de ataque">
                {(
                  [
                    ['todos', 'Todos'],
                    ['corpo', 'Corpo a Corpo'],
                    ['distancia', 'À Distância'],
                    ['magia', 'Magias'],
                  ] as const
                ).map(([value, label]) => (
                  <Button
                    key={value}
                    size="sm"
                    variant={ataqueTipoFilter === value ? 'default' : 'outline'}
                    onClick={() => setAtaqueTipoFilter(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            )}

            {system === 'dnd' && dndTab === 'racas' && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Modo de visualização de raças">
                  <Button
                    size="sm"
                    variant={racaViewMode === 'racas' ? 'default' : 'outline'}
                    onClick={() => setRacaViewMode('racas')}
                  >
                    Raças ({racasList.length})
                  </Button>
                  <Button
                    size="sm"
                    variant={racaViewMode === 'habilidades' ? 'default' : 'outline'}
                    onClick={() => setRacaViewMode('habilidades')}
                  >
                    Habilidades de Raça ({racaHabilidades.length})
                  </Button>
                </div>
                {racaViewMode === 'racas' && (
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar raças por tamanho">
                    {(
                      [
                        ['todos', 'Todos os tamanhos'],
                        ['Médio', 'Médio'],
                        ['Pequeno', 'Pequeno'],
                      ] as const
                    ).map(([value, label]) => (
                      <Button
                        key={value}
                        size="sm"
                        variant={racaTamanhoFilter === value ? 'default' : 'outline'}
                        onClick={() => setRacaTamanhoFilter(value)}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {system === 'dnd' && dndTab === 'classes' && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Modo de visualização de classes">
                  <Button
                    size="sm"
                    variant={classeViewMode === 'classes' ? 'default' : 'outline'}
                    onClick={() => {
                      setClasseViewMode('classes')
                      setLimit(PAGE_SIZE)
                    }}
                  >
                    Classes ({classesList.length})
                  </Button>
                  <Button
                    size="sm"
                    variant={classeViewMode === 'subclasses' ? 'default' : 'outline'}
                    onClick={() => {
                      setClasseViewMode('subclasses')
                      setLimit(PAGE_SIZE)
                    }}
                  >
                    Subclasses ({subclassesList.length})
                  </Button>
                  <Button
                    size="sm"
                    variant={classeViewMode === 'habilidades' ? 'default' : 'outline'}
                    onClick={() => {
                      setClasseViewMode('habilidades')
                      setLimit(PAGE_SIZE)
                    }}
                  >
                    Habilidades ({classeESubclasseHabilidades.length})
                  </Button>
                </div>

                {classeViewMode !== 'classes' && (
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por classe">
                    <Button
                      size="sm"
                      variant={classeFilter === 'todas' ? 'default' : 'outline'}
                      onClick={() => {
                        setClasseFilter('todas')
                        setLimit(PAGE_SIZE)
                      }}
                    >
                      Todas as classes
                    </Button>
                    {CLASSES_5E_LISTA.map((cls) => (
                      <Button
                        key={cls}
                        size="sm"
                        variant={classeFilter === cls ? 'default' : 'outline'}
                        onClick={() => {
                          setClasseFilter(cls)
                          setLimit(PAGE_SIZE)
                        }}
                      >
                        {cls}
                      </Button>
                    ))}
                  </div>
                )}

                {classeViewMode === 'habilidades' && (
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar habilidades por origem">
                    {(
                      [
                        ['todas', 'Todas'],
                        ['classe', 'De Classe'],
                        ['subclasse', 'De Subclasse'],
                      ] as const
                    ).map(([value, label]) => (
                      <Button
                        key={value}
                        size="sm"
                        variant={habilidadeOrigemFilter === value ? 'default' : 'outline'}
                        onClick={() => {
                          setHabilidadeOrigemFilter(value)
                          setLimit(PAGE_SIZE)
                        }}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {system === 'coc7e' && cocTab === 'pericias' && (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar perícias CoC 7e">
                {(
                  [
                    ['todas', 'Todas'],
                    ['comum', 'Comuns'],
                    ['incomum', 'Incomuns'],
                    ['moderna', 'Modernas'],
                  ] as const
                ).map(([value, label]) => (
                  <Button
                    key={value}
                    size="sm"
                    variant={cocPericiaFilter === value ? 'default' : 'outline'}
                    onClick={() => setCocPericiaFilter(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            )}

            {system === 'coc7e' && cocTab === 'armas' && (
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar armas CoC 7e">
                {(
                  [
                    ['todas', 'Todas'],
                    ['branca', 'Armas Brancas'],
                    ['fogo', 'Armas de Fogo'],
                  ] as const
                ).map(([value, label]) => (
                  <Button
                    key={value}
                    size="sm"
                    variant={cocArmaFilter === value ? 'default' : 'outline'}
                    onClick={() => setCocArmaFilter(value)}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            )}

            {system === 'dnd' && dndTab === 'itens' && (
              <div className="flex flex-col gap-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por tipo de item">
                    {(
                      [
                        ['todos', 'Todos'],
                        ['Arma', 'Armas'],
                        ['Armadura', 'Armaduras'],
                        ['Poção', 'Poções'],
                        ['Item', 'Itens & Relíquias'],
                      ] as const
                    ).map(([value, label]) => (
                      <Button
                        key={value}
                        size="sm"
                        variant={tipoItemFilter === value ? 'default' : 'outline'}
                        onClick={() => {
                          setTipoItemFilter(value)
                          if (value !== 'Arma') setWeaponSubtypeFilter('todas')
                          if (value !== 'Armadura') setArmorSubtypeFilter('todas')
                          if (value !== 'Item') setMiscSubtypeFilter('todos')
                          setLimit(PAGE_SIZE)
                        }}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por livro">
                    {(
                      [
                        ['todos', 'Todos os livros'],
                        ['PHB 2024', 'PHB 2024'],
                        ['DMG 5e', 'DMG 5e'],
                      ] as const
                    ).map(([value, label]) => (
                      <Button
                        key={value}
                        size="sm"
                        variant={fonteFilter === value ? 'default' : 'outline'}
                        onClick={() => {
                          setFonteFilter(value)
                          setLimit(PAGE_SIZE)
                        }}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                </div>

                {tipoItemFilter === 'Arma' && (
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por tipo de arma">
                    {(
                      [
                        ['todas', 'Todas as armas'],
                        ['espada', 'Espadas'],
                        ['machado', 'Machados'],
                        ['adaga', 'Adagas'],
                        ['arco', 'Arcos & Bestas'],
                        ['martelo', 'Martelos & Maças'],
                        ['lanca', 'Lanças & Hastes'],
                      ] as const
                    ).map(([value, label]) => (
                      <Button
                        key={value}
                        size="sm"
                        variant={weaponSubtypeFilter === value ? 'default' : 'outline'}
                        onClick={() => {
                          setWeaponSubtypeFilter(value)
                          setLimit(PAGE_SIZE)
                        }}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                )}

                {tipoItemFilter === 'Armadura' && (
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por tipo de armadura">
                    {(
                      [
                        ['todas', 'Todas as armaduras'],
                        ['leve', 'Leves'],
                        ['media', 'Médias'],
                        ['pesada', 'Pesadas'],
                        ['escudo', 'Escudos'],
                      ] as const
                    ).map(([value, label]) => (
                      <Button
                        key={value}
                        size="sm"
                        variant={armorSubtypeFilter === value ? 'default' : 'outline'}
                        onClick={() => {
                          setArmorSubtypeFilter(value)
                          setLimit(PAGE_SIZE)
                        }}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                )}

                {tipoItemFilter === 'Item' && (
                  <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtrar por categoria de item">
                    {(
                      [
                        ['todos', 'Todos os itens'],
                        ['anel', 'Anéis & Amuletos'],
                        ['cajado', 'Cajados & Varinhas'],
                        ['pergaminho', 'Pergaminhos & Tomos'],
                        ['equipamento', 'Equipamentos Gerais'],
                      ] as const
                    ).map(([value, label]) => (
                      <Button
                        key={value}
                        size="sm"
                        variant={miscSubtypeFilter === value ? 'default' : 'outline'}
                        onClick={() => {
                          setMiscSubtypeFilter(value)
                          setLimit(PAGE_SIZE)
                        }}
                      >
                        {label}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {system === 'dnd' && dndTab === 'monstros' && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {monstros.slice(0, limit).map((m) => {
                const hasFullStatblock = Boolean(MONSTROS_DETALHES[m.nome])
                return (
                  <ClickableCard
                    key={m.nome}
                    onClick={() => setSelected({ kind: 'monstro', data: m })}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base group-hover:text-primary">{m.nome}</CardTitle>
                        <Badge variant="secondary">ND {m.nd}</Badge>
                      </div>
                      {m.tipo && <p className="text-xs text-muted-foreground">{m.tipo}</p>}
                    </CardHeader>
                    <CardContent className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline">PV {m.hpMax}</Badge>
                        <Badge variant="outline">CA {m.ca}</Badge>
                        <Badge variant="outline">DES {m.dex}</Badge>
                        {hasFullStatblock && <Badge variant="secondary">Ficha completa</Badge>}
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </CardContent>
                  </ClickableCard>
                )
              })}
            </div>
            {monstros.length > limit && (
              <div className="flex justify-center pt-2">
                <Button variant="outline" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                  Mostrar mais monstros ({monstros.length - limit} restantes)
                </Button>
              </div>
            )}
          </>
        )}

        {system === 'dnd' && dndTab === 'magias' && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {magias.slice(0, limit).map((mg) => {
                const det = MAGIAS_DETALHES[mg.nome]
                const metaLine = [
                  mg.tempo && `Tempo: ${mg.tempo}`,
                  mg.alcance && `Alcance: ${mg.alcance}`,
                  mg.duracao && `Duração: ${mg.duracao}`,
                ]
                  .filter(Boolean)
                  .join(' · ')
                return (
                  <ItemMagiaCard
                    key={mg.nome}
                    kind="MAGIA"
                    name={mg.nome}
                    level={mg.nivel}
                    damage={det?.danoOuCura ?? null}
                    subtitle={`${mg.nivel === 0 ? 'Truque' : `${mg.nivel}º Círculo`} · ${mg.escola}${
                      mg.classes ? ` · ${mg.classes}` : ''
                    }`}
                    description={det?.descricao ?? (metaLine || 'Clique para ver os detalhes da magia.')}
                    onCardClick={() => setSelected({ kind: 'magia', data: mg })}
                    badges={
                      <>
                        {mg.concentracao && <Badge variant="outline">Concentração</Badge>}
                        {mg.ritual && <Badge variant="outline">Ritual</Badge>}
                        {mg.fonte && <Badge variant="outline">{mg.fonte}</Badge>}
                      </>
                    }
                  />
                )
              })}
            </div>
            {magias.length > limit && (
              <div className="flex justify-center pt-2">
                <Button variant="outline" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                  Mostrar mais magias ({magias.length - limit} restantes)
                </Button>
              </div>
            )}
          </>
        )}

        {system === 'dnd' && dndTab === 'itens' && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {dndItens.slice(0, limit).map((it) => {
                const det = ITENS_DETALHES[it.nome]
                const peso = det?.peso ?? inferItemPeso(it)
                return (
                  <ItemMagiaCard
                    key={it.nome}
                    kind="ITEM"
                    name={it.nome}
                    damage={det?.danoOuCura ?? null}
                    rarity={it.raridade ?? null}
                    subtitle={[it.tipo, peso].filter(Boolean).join(' · ')}
                    description={det?.resumo ?? it.detalhes}
                    onCardClick={() => setSelected({ kind: 'item', data: it })}
                    badges={
                      <>
                        {it.raridade && it.raridade !== 'Nenhum' && (
                          <Badge variant="outline" className={getRarityBadgeClass(it.raridade)}>
                            {it.raridade}
                          </Badge>
                        )}
                        {it.sintonizacao && <Badge variant="outline">Sintonização</Badge>}
                        {it.fonte && <Badge variant="outline">{it.fonte}</Badge>}
                      </>
                    }
                  />
                )
              })}
            </div>
            {dndItens.length > limit && (
              <div className="flex justify-center pt-2">
                <Button variant="outline" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                  Mostrar mais itens ({dndItens.length - limit} restantes)
                </Button>
              </div>
            )}
          </>
        )}

        {system === 'dnd' && dndTab === 'recursos' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dndRecursos.map((r) => (
              <ClickableCard
                key={r.nome}
                onClick={() => setSelected({ kind: 'recurso', data: r })}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base group-hover:text-primary">{r.nome}</CardTitle>
                    <Badge variant="secondary">Máx {r.max}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="outline">Descanso {r.descanso.toLowerCase()}</Badge>
                    {r.classe && <Badge variant="outline">{r.classe}</Badge>}
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </CardContent>
              </ClickableCard>
            ))}
          </div>
        )}

        {system === 'dnd' && dndTab === 'ataques' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dndAtaques.map((a) => {
              const isSpell = a.maestria === 'Magia' || /truque/i.test(a.nome)
              const masteryDesc = a.maestria ? MAESTRIAS_DETALHES[a.maestria] : undefined
              return (
                <ItemMagiaCard
                  key={a.nome}
                  kind={isSpell ? 'MAGIA' : 'ITEM'}
                  name={a.nome}
                  damage={a.formula}
                  subtitle={`Acerto +${a.bonus}${a.maestria ? ` · ${a.maestria}` : ''}`}
                  description={masteryDesc ?? `Ataque padrão com bônus +${a.bonus} e dano ${a.formula}.`}
                  onCardClick={() => setSelected({ kind: 'ataque', data: a })}
                  badges={
                    <>
                      <Badge variant="outline">+{a.bonus} acerto</Badge>
                      {a.maestria && <Badge variant="outline">{a.maestria}</Badge>}
                    </>
                  }
                />
              )
            })}
          </div>
        )}

        {system === 'dnd' && dndTab === 'racas' && racaViewMode === 'racas' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {racasList.map((r) => (
              <ItemMagiaCard
                key={r.nome}
                kind="ITEM"
                name={r.nome}
                illustration={RACA_ILLUSTRATION_MAP[r.nome] ?? 'arcano'}
                pixelIcon={RACA_PIXEL_ICON_MAP[r.nome]}
                damage={r.deslocamento.split(' ')[0]}
                badgeLabel="Desloc."
                subtitle={`${r.tamanho} · ${r.tracos.length} traços`}
                description={r.resumo}
                onCardClick={() => setSelected({ kind: 'raca', data: r })}
                badges={
                  <>
                    <Badge variant="outline">{r.tamanho}</Badge>
                    <Badge variant="outline">{r.tracos[0]}</Badge>
                  </>
                }
              />
            ))}
          </div>
        )}

        {system === 'dnd' && dndTab === 'racas' && racaViewMode === 'habilidades' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {racaHabilidades.map((h) => (
              <ItemMagiaCard
                key={h.id}
                kind="MAGIA"
                name={h.nome}
                illustration={h.ilustracao}
                damage="Raça"
                badgeLabel="Origem"
                subtitle={h.origem}
                description={h.descricao}
                onCardClick={() =>
                  setSelected({
                    kind: 'habilidade',
                    data: { nome: h.nome, origem: h.origem, descricao: h.descricao },
                  })
                }
                badges={<Badge variant="outline">{h.raca}</Badge>}
              />
            ))}
          </div>
        )}

        {system === 'dnd' && dndTab === 'classes' && classeViewMode === 'classes' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {classesList.map((c) => {
              const subCount = Object.values(SUBCLASSES_DETALHES).filter((s) => s.classe === c.nome).length
              return (
                <ItemMagiaCard
                  key={c.nome}
                  kind="ITEM"
                  name={c.nome}
                  illustration={c.ilustracao}
                  damage={c.dadoVida}
                  badgeLabel="Dado Vida"
                  subtitle={`${c.atributoPrincipal} · ${subCount} subclasses`}
                  description={c.resumo}
                  onCardClick={() => setSelected({ kind: 'classe', data: c })}
                  badges={
                    <>
                      <Badge variant="outline">{c.salvaguardas}</Badge>
                      <Badge variant="outline">{c.habilidades.length} habs</Badge>
                    </>
                  }
                />
              )
            })}
          </div>
        )}

        {system === 'dnd' && dndTab === 'classes' && classeViewMode === 'subclasses' && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {subclassesList.slice(0, limit).map((s) => {
                const cls = CLASSES_DETALHES[s.classe]
                return (
                  <ItemMagiaCard
                    key={s.nome}
                    kind="MAGIA"
                    name={s.nome}
                    illustration={cls?.ilustracao ?? 'arcano'}
                    damage={`Nv ${s.nivelDesbloqueio}`}
                    badgeLabel="Desbloqueio"
                    subtitle={`${s.classe} · ${s.papel}`}
                    description={s.resumo}
                    onCardClick={() => setSelected({ kind: 'subclasse', data: s })}
                    badges={
                      <>
                        <Badge variant="outline">{s.classe}</Badge>
                        <Badge variant="outline">{s.habilidades.length} habs</Badge>
                      </>
                    }
                  />
                )
              })}
            </div>
            {subclassesList.length > limit && (
              <div className="flex justify-center pt-2">
                <Button variant="outline" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                  Mostrar mais subclasses ({subclassesList.length - limit} restantes)
                </Button>
              </div>
            )}
          </>
        )}

        {system === 'dnd' && dndTab === 'classes' && classeViewMode === 'habilidades' && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {classeESubclasseHabilidades.slice(0, limit).map((h) => (
                <ItemMagiaCard
                  key={h.id}
                  kind="MAGIA"
                  name={h.nome}
                  illustration={h.ilustracao}
                  damage={`Nv ${h.nivel}`}
                  badgeLabel="Nível"
                  subtitle={h.origem}
                  description={h.descricao}
                  onCardClick={() =>
                    setSelected({
                      kind: 'habilidade',
                      data: {
                        nome: h.nome,
                        origem: h.origem,
                        nivel: h.nivel,
                        descricao: h.descricao,
                      },
                    })
                  }
                  badges={
                    <>
                      <Badge variant="outline">{h.classe}</Badge>
                      <Badge variant="outline">
                        {h.origemTipo === 'classe' ? 'Classe' : 'Subclasse'}
                      </Badge>
                    </>
                  }
                />
              ))}
            </div>
            {classeESubclasseHabilidades.length > limit && (
              <div className="flex justify-center pt-2">
                <Button variant="outline" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                  Mostrar mais habilidades ({classeESubclasseHabilidades.length - limit} restantes)
                </Button>
              </div>
            )}
          </>
        )}

        {system === 'dnd' && dndTab === 'condicoes' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {condicoes.map((c) => {
              const det = CONDICOES_5E_DETALHES[c]
              const count = det?.efeitos.length ?? 0
              return (
                <ItemMagiaCard
                  key={c}
                  kind="MAGIA"
                  name={c}
                  illustration={CONDICAO_ILLUSTRATION_MAP[c] ?? 'arcano'}
                  damage={count > 0 ? String(count) : '—'}
                  badgeLabel={count === 1 ? 'Efeito' : 'Efeitos'}
                  subtitle="Condição · D&D 5e / 2024"
                  description={
                    det ? `${det.resumo} ${det.efeitos[0] ?? ''}`.trim() : 'Condição de combate.'
                  }
                  onCardClick={() => setSelected({ kind: 'condicao', data: c })}
                  badges={<Badge variant="outline">Condição</Badge>}
                />
              )
            })}
          </div>
        )}

        {system === 'zaman' && (
          <div className="space-y-6">
            <section className="space-y-2">
              <h2 className="text-base font-bold">Armas de Fogo, Munições &amp; Acessórios ({zamanItens.length})</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {zamanItens.map((it) => {
                  const peso = inferItemPeso(it)
                  return (
                    <ItemMagiaCard
                      key={it.nome}
                      kind="ITEM"
                      name={it.nome}
                      rarity={it.raridade ?? null}
                      subtitle={[it.tipo, peso].filter(Boolean).join(' · ')}
                      description={it.detalhes}
                      onCardClick={() => setSelected({ kind: 'item', data: it })}
                      badges={
                        <>
                          {it.raridade && it.raridade !== 'Nenhum' && (
                            <Badge variant="outline" className={getRarityBadgeClass(it.raridade)}>
                              {it.raridade}
                            </Badge>
                          )}
                          {it.sintonizacao && <Badge variant="outline">Sintonização</Badge>}
                        </>
                      }
                    />
                  )
                })}
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold">Ataques &amp; Recursos Gunner ({zamanAtaques.length + zamanRecursos.length})</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {zamanAtaques.map((a) => (
                  <ItemMagiaCard
                    key={a.nome}
                    kind="ITEM"
                    name={a.nome}
                    damage={a.formula}
                    subtitle={`Acerto +${a.bonus}${a.maestria ? ` · ${a.maestria}` : ''}`}
                    description={`Ataque Gunner com bônus +${a.bonus} e dano ${a.formula}.`}
                    onCardClick={() => setSelected({ kind: 'ataque', data: a })}
                    badges={
                      <>
                        <Badge variant="outline">+{a.bonus} acerto</Badge>
                        {a.maestria && <Badge variant="outline">{a.maestria}</Badge>}
                      </>
                    }
                  />
                ))}
                {zamanRecursos.map((r) => (
                  <ClickableCard
                    key={r.nome}
                    onClick={() => setSelected({ kind: 'recurso', data: r })}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base group-hover:text-primary">{r.nome}</CardTitle>
                        <Badge variant="secondary">Máx {r.max}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline">Descanso {r.descanso.toLowerCase()}</Badge>
                        {r.classe && <Badge variant="outline">{r.classe}</Badge>}
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </CardContent>
                  </ClickableCard>
                ))}
              </div>
            </section>
          </div>
        )}

        {system === 'coc7e' && cocTab === 'ocupacoes' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COC_OCUPACOES_PRESETS.filter((o) => !q || o.nome.toLowerCase().includes(q) || o.pericias.toLowerCase().includes(q)).map((o) => (
              <ClickableCard
                key={o.nome}
                onClick={() => setSelected({ kind: 'coc-ocupacao', data: o })}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base group-hover:text-primary">{o.nome}</CardTitle>
                    <Badge variant="secondary">Crédito {o.credito}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">Pontos: {o.pontos}</p>
                </CardHeader>
                <CardContent className="flex items-end justify-between gap-2 text-xs text-muted-foreground">
                  <span className="line-clamp-3">{o.pericias}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </CardContent>
              </ClickableCard>
            ))}
          </div>
        )}

        {system === 'coc7e' && cocTab === 'armas' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COC_ARMAS_PRESETS.filter((w) => {
              if (cocArmaFilter === 'fogo' && !/\b(arma de fogo|pistola|rev[oó]lver|espingarda|rifle|fuzil|metralhadora|submetralhadora)\b/i.test(`${w.nome} ${w.pericia}`)) {
                return false
              }
              if (cocArmaFilter === 'branca' && /\b(arma de fogo|pistola|rev[oó]lver|espingarda|rifle|fuzil|metralhadora|submetralhadora)\b/i.test(`${w.nome} ${w.pericia}`)) {
                return false
              }
              return !q || w.nome.toLowerCase().includes(q) || w.pericia.toLowerCase().includes(q)
            }).map((w) => (
              <ItemMagiaCard
                key={w.nome}
                kind="ITEM"
                name={w.nome}
                damage={w.dano}
                subtitle={w.pericia}
                description={`Alcance ${w.alcance} · Usos ${w.usos} · Munição ${w.municao} · Defeito ${w.defeito}`}
                onCardClick={() => setSelected({ kind: 'coc-arma', data: w })}
              />
            ))}
          </div>
        )}

        {system === 'coc7e' && cocTab === 'pericias' && (
          <div className="flex flex-wrap gap-2">
            {COC_PERICIAS_PRESETS.filter((s) => {
              if (cocPericiaFilter === 'incomum' && !s.incomum) return false
              if (cocPericiaFilter === 'moderna' && !s.moderna) return false
              if (cocPericiaFilter === 'comum' && (s.incomum || s.moderna)) return false
              return !q || s.nome.toLowerCase().includes(q)
            }).map((s) => (
              <button
                key={s.nome}
                type="button"
                onClick={() => setSelected({ kind: 'coc-pericia', data: s })}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-background/60 px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {s.nome} ({s.baseLabel})
              </button>
            ))}
          </div>
        )}

        <CompendioDetailDialog item={selected} onClose={() => setSelected(null)} />
      </main>
  )
}
