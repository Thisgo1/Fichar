import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  BookOpen,
  Flame,
  Search,
  Shield,
  Skull,
  Sparkles,
  Sword,
  Zap,
} from 'lucide-react'
import { Button, buttonVariants } from '@/components/ui/button'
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
    <div className="min-h-screen text-foreground">
      <header className="glass sticky top-0 z-20 border-b px-6 py-4">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
              <ArrowLeft className="mr-1.5 h-4 w-4" />
              Início
            </Link>
            <div>
              <h1 className="flex items-center gap-2 text-xl font-bold">
                <BookOpen className="h-5 w-5 text-primary" />
                Compêndio de RPGs
              </h1>
              <p className="text-xs text-muted-foreground">
                D&amp;D 5e / 5.5 (2024) · Zaman&apos;s Guide · Chamado de Cthulhu 7e
              </p>
            </div>
          </div>
          <Link to="/mesas" className={buttonVariants({ variant: 'default', size: 'sm' })}>
            Ir para Mesas
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 p-6">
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
              {monstros.slice(0, limit).map((m) => (
                <Card key={m.nome} className="glass animate-card-in">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">{m.nome}</CardTitle>
                      <Badge variant="secondary">ND {m.nd}</Badge>
                    </div>
                    {m.tipo && <p className="text-xs text-muted-foreground">{m.tipo}</p>}
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-2 text-xs">
                    <Badge variant="outline">PV {m.hpMax}</Badge>
                    <Badge variant="outline">CA {m.ca}</Badge>
                    <Badge variant="outline">DES {m.dex}</Badge>
                  </CardContent>
                </Card>
              ))}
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
              {magias.slice(0, limit).map((mg) => (
                <Card key={mg.nome} className="glass animate-card-in">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">{mg.nome}</CardTitle>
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
                    <div className="flex flex-wrap gap-1 pt-1">
                      {mg.concentracao && <Badge variant="outline">Concentração</Badge>}
                      {mg.ritual && <Badge variant="outline">Ritual</Badge>}
                      {mg.fonte && <Badge variant="outline">{mg.fonte}</Badge>}
                    </div>
                  </CardContent>
                </Card>
              ))}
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
                <Card key={it.nome} className="glass animate-card-in">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">{it.nome}</CardTitle>
                      <Badge variant="secondary">{it.tipo}</Badge>
                    </div>
                    {it.detalhes && <p className="text-xs text-muted-foreground">{it.detalhes}</p>}
                  </CardHeader>
                  <CardContent className="flex flex-wrap gap-1.5 text-xs">
                    {it.raridade && <Badge variant="outline">{it.raridade}</Badge>}
                    {it.sintonizacao && <Badge variant="outline">Sintonização</Badge>}
                    {it.fonte && <Badge variant="outline">{it.fonte}</Badge>}
                  </CardContent>
                </Card>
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
              <Card key={r.nome} className="glass animate-card-in">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{r.nome}</CardTitle>
                    <Badge variant="secondary">Máx {r.max}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-1.5 text-xs">
                  <Badge variant="outline">Descanso {r.descanso.toLowerCase()}</Badge>
                  {r.classe && <Badge variant="outline">{r.classe}</Badge>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {system === 'dnd' && dndTab === 'ataques' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dndAtaques.map((a) => (
              <Card key={a.nome} className="glass animate-card-in">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{a.nome}</CardTitle>
                    <Badge variant="secondary">+{a.bonus}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-1.5 text-xs">
                  <Badge variant="outline">Dano {a.formula}</Badge>
                  {a.maestria && <Badge variant="outline">{a.maestria}</Badge>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {system === 'dnd' && dndTab === 'condicoes' && (
          <div className="flex flex-wrap gap-2">
            {condicoes.map((c) => (
              <Badge key={c} variant="secondary" className="px-3 py-1.5 text-sm">
                {c}
              </Badge>
            ))}
          </div>
        )}

        {system === 'zaman' && (
          <div className="space-y-6">
            <section className="space-y-2">
              <h2 className="text-base font-bold">Armas de Fogo, Munições &amp; Acessórios ({zamanItens.length})</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {zamanItens.map((it) => (
                  <Card key={it.nome} className="glass animate-card-in">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base">{it.nome}</CardTitle>
                        <Badge variant="secondary">{it.tipo}</Badge>
                      </div>
                      {it.detalhes && <p className="text-xs text-muted-foreground">{it.detalhes}</p>}
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-1.5 text-xs">
                      {it.raridade && <Badge variant="outline">{it.raridade}</Badge>}
                      {it.sintonizacao && <Badge variant="outline">Sintonização</Badge>}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold">Ataques &amp; Recursos Gunner ({zamanAtaques.length + zamanRecursos.length})</h2>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {zamanAtaques.map((a) => (
                  <Card key={a.nome} className="glass animate-card-in">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base">{a.nome}</CardTitle>
                        <Badge variant="secondary">+{a.bonus}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-1.5 text-xs">
                      <Badge variant="outline">Dano {a.formula}</Badge>
                      {a.maestria && <Badge variant="outline">{a.maestria}</Badge>}
                    </CardContent>
                  </Card>
                ))}
                {zamanRecursos.map((r) => (
                  <Card key={r.nome} className="glass animate-card-in">
                    <CardHeader className="pb-2">
                      <div className="flex items-start justify-between gap-2">
                        <CardTitle className="text-base">{r.nome}</CardTitle>
                        <Badge variant="secondary">Máx {r.max}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-1.5 text-xs">
                      <Badge variant="outline">Descanso {r.descanso.toLowerCase()}</Badge>
                      {r.classe && <Badge variant="outline">{r.classe}</Badge>}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </div>
        )}

        {system === 'coc7e' && cocTab === 'ocupacoes' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COC_OCUPACOES_PRESETS.filter((o) => !q || o.nome.toLowerCase().includes(q) || o.pericias.toLowerCase().includes(q)).map((o) => (
              <Card key={o.nome} className="glass animate-card-in">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{o.nome}</CardTitle>
                    <Badge variant="secondary">Crédito {o.credito}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">Pontos: {o.pontos}</p>
                </CardHeader>
                <CardContent className="text-xs text-muted-foreground">{o.pericias}</CardContent>
              </Card>
            ))}
          </div>
        )}

        {system === 'coc7e' && cocTab === 'armas' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COC_ARMAS_PRESETS.filter((w) => !q || w.nome.toLowerCase().includes(q) || w.pericia.toLowerCase().includes(q)).map((w) => (
              <Card key={w.nome} className="glass animate-card-in">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{w.nome}</CardTitle>
                    <Badge variant="secondary">{w.dano}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{w.pericia}</p>
                </CardHeader>
                <CardContent className="flex flex-wrap gap-1.5 text-xs">
                  <Badge variant="outline">Alcance {w.alcance}</Badge>
                  <Badge variant="outline">Usos {w.usos}</Badge>
                  <Badge variant="outline">Mun. {w.municao}</Badge>
                  <Badge variant="outline">Defeito {w.defeito}</Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {system === 'coc7e' && cocTab === 'pericias' && (
          <div className="flex flex-wrap gap-2">
            {COC_PERICIAS_PRESETS.filter((s) => !q || s.nome.toLowerCase().includes(q)).map((s) => (
              <Badge key={s.nome} variant="outline" className="px-2.5 py-1 text-xs">
                {s.nome} ({s.baseLabel})
              </Badge>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
