import { useMemo, useState } from 'react'
import {
  BookOpen,
  ChevronRight,
  Flame,
  Search,
  Shield,
  Skull,
  Sparkles,
  Sword,
  Zap,
} from 'lucide-react'
import {
  CompendioDetailDialog,
  type CompendioSelectedItem,
} from '@/components/compendio-detail-dialog'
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
import { MAGIAS_DETALHES, MONSTROS_DETALHES } from '@/data/compendio-5e-detalhes'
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
type DndTab = 'monstros' | 'magias' | 'itens' | 'recursos' | 'ataques' | 'condicoes'
type CocTab = 'ocupacoes' | 'armas' | 'pericias'

const PAGE_SIZE = 48

export function CompendioPage() {
  const [system, setSystem] = useState<RpgSystem>('dnd')
  const [dndTab, setDndTab] = useState<DndTab>('monstros')
  const [cocTab, setCocTab] = useState<CocTab>('ocupacoes')
  const [query, setQuery] = useState('')
  const [nivelFilter, setNivelFilter] = useState<string>('todos')
  const [tipoItemFilter, setTipoItemFilter] = useState<string>('todos')
  const [fonteFilter, setFonteFilter] = useState<string>('todos')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [selected, setSelected] = useState<CompendioSelectedItem | null>(null)

  const q = query.trim().toLowerCase()

  const monstros = useMemo(
    () =>
      MONSTROS_PRESETS.filter(
        (m) =>
          !q ||
          m.nome.toLowerCase().includes(q) ||
          (m.tipo ?? '').toLowerCase().includes(q) ||
          m.nd.toLowerCase().includes(q),
      ),
    [q],
  )

  const magias = useMemo(
    () =>
      MAGIAS_PRESETS.filter((mg) => {
        if (nivelFilter !== 'todos' && String(mg.nivel) !== nivelFilter) return false
        if (!q) return true
        return (
          mg.nome.toLowerCase().includes(q) ||
          mg.escola.toLowerCase().includes(q) ||
          (mg.classes ?? '').toLowerCase().includes(q)
        )
      }),
    [q, nivelFilter],
  )

  const dndItens = useMemo(
    () =>
      ITENS_PRESETS.filter((it) => {
        if ((it.fonte ?? '') === "Zaman's Guide") return false
        if (tipoItemFilter !== 'todos' && it.tipo !== tipoItemFilter) return false
        if (fonteFilter !== 'todos' && (it.fonte ?? '') !== fonteFilter) return false
        if (!q) return true
        return (
          it.nome.toLowerCase().includes(q) ||
          (it.detalhes ?? '').toLowerCase().includes(q) ||
          (it.raridade ?? '').toLowerCase().includes(q)
        )
      }),
    [q, tipoItemFilter, fonteFilter],
  )

  const dndRecursos = useMemo(
    () =>
      RECURSOS_PRESETS.filter(
        (r) =>
          (r.fonte ?? '') !== "Zaman's Guide" &&
          (!q ||
            r.nome.toLowerCase().includes(q) ||
            (r.classe ?? '').toLowerCase().includes(q)),
      ),
    [q],
  )

  const dndAtaques = useMemo(
    () =>
      ATAQUES_PRESETS.filter(
        (a) =>
          (a.fonte ?? '') !== "Zaman's Guide" &&
          (!q ||
            a.nome.toLowerCase().includes(q) ||
            (a.maestria ?? '').toLowerCase().includes(q)),
      ),
    [q],
  )

  const condicoes = useMemo(
    () => CONDICOES_5E.filter((c) => !q || c.toLowerCase().includes(q)),
    [q],
  )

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
          <CardContent className="flex flex-wrap items-center gap-3 pt-4">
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

            {system === 'dnd' && dndTab === 'magias' && (
              <select
                aria-label="Filtrar por círculo"
                className="rounded-md border bg-background px-2.5 py-2 text-xs"
                value={nivelFilter}
                onChange={(e) => setNivelFilter(e.target.value)}
              >
                <option value="todos">Todos os círculos</option>
                <option value="0">Truque (0)</option>
                {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
                  <option key={n} value={String(n)}>
                    {n}º Círculo
                  </option>
                ))}
              </select>
            )}

            {system === 'dnd' && dndTab === 'itens' && (
              <>
                <select
                  aria-label="Filtrar por tipo de item"
                  className="rounded-md border bg-background px-2.5 py-2 text-xs"
                  value={tipoItemFilter}
                  onChange={(e) => setTipoItemFilter(e.target.value)}
                >
                  <option value="todos">Todos os tipos</option>
                  <option value="Arma">Arma</option>
                  <option value="Armadura">Armadura</option>
                  <option value="Poção">Poção</option>
                  <option value="Item">Item</option>
                </select>
                <select
                  aria-label="Filtrar por livro"
                  className="rounded-md border bg-background px-2.5 py-2 text-xs"
                  value={fonteFilter}
                  onChange={(e) => setFonteFilter(e.target.value)}
                >
                  <option value="todos">Todos os livros D&amp;D</option>
                  <option value="PHB 2024">PHB 2024</option>
                  <option value="DMG 5e">DMG 5e (Guia do Mestre)</option>
                </select>
              </>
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
                const hasDesc = Boolean(MAGIAS_DETALHES[mg.nome])
                return (
                  <ClickableCard
                    key={mg.nome}
                    onClick={() => setSelected({ kind: 'magia', data: mg })}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base group-hover:text-primary">{mg.nome}</CardTitle>
                        <Badge variant="secondary">{mg.nivel === 0 ? 'Truque' : `${mg.nivel}º`}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {mg.escola}
                        {mg.classes ? ` · ${mg.classes}` : ''}
                      </p>
                    </CardHeader>
                    <CardContent className="space-y-1 text-xs text-muted-foreground">
                      {mg.tempo && <p>Tempo: {mg.tempo}</p>}
                      {mg.alcance && <p>Alcance: {mg.alcance}</p>}
                      {mg.duracao && <p>Duração: {mg.duracao}</p>}
                      <div className="flex items-center justify-between gap-2 pt-1">
                        <div className="flex flex-wrap gap-1">
                          {mg.concentracao && <Badge variant="outline">Concentração</Badge>}
                          {mg.ritual && <Badge variant="outline">Ritual</Badge>}
                          {mg.fonte && <Badge variant="outline">{mg.fonte}</Badge>}
                          {hasDesc && <Badge variant="secondary">Descrição</Badge>}
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                      </div>
                    </CardContent>
                  </ClickableCard>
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
              {dndItens.slice(0, limit).map((it) => (
                <ClickableCard
                  key={it.nome}
                  onClick={() => setSelected({ kind: 'item', data: it })}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base group-hover:text-primary">{it.nome}</CardTitle>
                      <Badge variant="secondary">{it.tipo}</Badge>
                    </div>
                    {it.detalhes && <p className="line-clamp-2 text-xs text-muted-foreground">{it.detalhes}</p>}
                  </CardHeader>
                  <CardContent className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap gap-1.5">
                      {it.raridade && <Badge variant="outline">{it.raridade}</Badge>}
                      {it.sintonizacao && <Badge variant="outline">Sintonização</Badge>}
                      {it.fonte && <Badge variant="outline">{it.fonte}</Badge>}
                    </div>
                    <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                  </CardContent>
                </ClickableCard>
              ))}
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
            {dndAtaques.map((a) => (
              <ClickableCard
                key={a.nome}
                onClick={() => setSelected({ kind: 'ataque', data: a })}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base group-hover:text-primary">{a.nome}</CardTitle>
                    <Badge variant="secondary">+{a.bonus}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="outline">Dano {a.formula}</Badge>
                    {a.maestria && <Badge variant="outline">{a.maestria}</Badge>}
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </CardContent>
              </ClickableCard>
            ))}
          </div>
        )}

        {system === 'dnd' && dndTab === 'condicoes' && (
          <div className="flex flex-wrap gap-2">
            {condicoes.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setSelected({ kind: 'condicao', data: c })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground transition-colors hover:border-primary/50 hover:bg-secondary/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {c}
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
              </button>
            ))}
          </div>
        )}

        {system === 'zaman' && (
          <div className="space-y-6">
            <section className="space-y-2">
              <h2 className="text-base font-bold">Armas de Fogo, Munições &amp; Acessórios ({zamanItens.length})</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {zamanItens.map((it) => (
                  <ClickableCard
                    key={it.nome}
                    onClick={() => setSelected({ kind: 'item', data: it })}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base group-hover:text-primary">{it.nome}</CardTitle>
                        <Badge variant="secondary">{it.tipo}</Badge>
                      </div>
                      {it.detalhes && <p className="line-clamp-2 text-xs text-muted-foreground">{it.detalhes}</p>}
                    </CardHeader>
                    <CardContent className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap gap-1.5">
                        {it.raridade && <Badge variant="outline">{it.raridade}</Badge>}
                        {it.sintonizacao && <Badge variant="outline">Sintonização</Badge>}
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </CardContent>
                  </ClickableCard>
                ))}
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold">Ataques &amp; Recursos Gunner ({zamanAtaques.length + zamanRecursos.length})</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {zamanAtaques.map((a) => (
                  <ClickableCard
                    key={a.nome}
                    onClick={() => setSelected({ kind: 'ataque', data: a })}
                  >
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base group-hover:text-primary">{a.nome}</CardTitle>
                        <Badge variant="secondary">+{a.bonus}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex items-center justify-between gap-2 text-xs">
                      <div className="flex flex-wrap gap-1.5">
                        <Badge variant="outline">Dano {a.formula}</Badge>
                        {a.maestria && <Badge variant="outline">{a.maestria}</Badge>}
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                    </CardContent>
                  </ClickableCard>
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
            {COC_ARMAS_PRESETS.filter((w) => !q || w.nome.toLowerCase().includes(q) || w.pericia.toLowerCase().includes(q)).map((w) => (
              <ClickableCard
                key={w.nome}
                onClick={() => setSelected({ kind: 'coc-arma', data: w })}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base group-hover:text-primary">{w.nome}</CardTitle>
                    <Badge variant="secondary">{w.dano}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{w.pericia}</p>
                </CardHeader>
                <CardContent className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap gap-1.5">
                    <Badge variant="outline">Alcance {w.alcance}</Badge>
                    <Badge variant="outline">Usos {w.usos}</Badge>
                    <Badge variant="outline">Mun. {w.municao}</Badge>
                    <Badge variant="outline">Defeito {w.defeito}</Badge>
                  </div>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </CardContent>
              </ClickableCard>
            ))}
          </div>
        )}

        {system === 'coc7e' && cocTab === 'pericias' && (
          <div className="flex flex-wrap gap-2">
            {COC_PERICIAS_PRESETS.filter((s) => !q || s.nome.toLowerCase().includes(q)).map((s) => (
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
