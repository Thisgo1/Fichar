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

type CompendioTab = 'monstros' | 'magias' | 'itens' | 'recursos' | 'ataques' | 'condicoes' | 'coc7e'

const PAGE_SIZE = 48

export function CompendioPage() {
  const [tab, setTab] = useState<CompendioTab>('monstros')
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

  const itens = useMemo(
    () =>
      ITENS_PRESETS.filter((it) => {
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

  const recursos = useMemo(
    () =>
      RECURSOS_PRESETS.filter(
        (r) =>
          !q ||
          r.nome.toLowerCase().includes(q) ||
          (r.classe ?? '').toLowerCase().includes(q) ||
          (r.fonte ?? '').toLowerCase().includes(q),
      ),
    [q],
  )

  const ataques = useMemo(
    () =>
      ATAQUES_PRESETS.filter(
        (a) =>
          !q ||
          a.nome.toLowerCase().includes(q) ||
          (a.maestria ?? '').toLowerCase().includes(q) ||
          (a.fonte ?? '').toLowerCase().includes(q),
      ),
    [q],
  )

  const condicoes = useMemo(
    () => CONDICOES_5E.filter((c) => !q || c.toLowerCase().includes(q)),
    [q],
  )

  function switchTab(next: CompendioTab) {
    setTab(next)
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
                Compêndio D&amp;D 5e / 5.5 (2024) &amp; Zaman&apos;s Guide
              </h1>
              <p className="text-xs text-muted-foreground">
                {MONSTROS_PRESETS.length} monstros · {MAGIAS_PRESETS.length} magias ·{' '}
                {ITENS_PRESETS.length} itens &amp; armas · {RECURSOS_PRESETS.length} recursos
              </p>
            </div>
          </div>
          <Link to="/mesas" className={buttonVariants({ variant: 'default', size: 'sm' })}>
            Ir para Mesas
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-4 p-6">
        <div className="flex flex-wrap gap-2">
          <Button
            size="sm"
            variant={tab === 'monstros' ? 'default' : 'outline'}
            onClick={() => switchTab('monstros')}
          >
            <Skull className="mr-1.5 h-4 w-4" />
            Monstros ({MONSTROS_PRESETS.length})
          </Button>
          <Button
            size="sm"
            variant={tab === 'magias' ? 'default' : 'outline'}
            onClick={() => switchTab('magias')}
          >
            <Sparkles className="mr-1.5 h-4 w-4" />
            Magias ({MAGIAS_PRESETS.length})
          </Button>
          <Button
            size="sm"
            variant={tab === 'itens' ? 'default' : 'outline'}
            onClick={() => switchTab('itens')}
          >
            <Shield className="mr-1.5 h-4 w-4" />
            Itens &amp; Armas ({ITENS_PRESETS.length})
          </Button>
          <Button
            size="sm"
            variant={tab === 'recursos' ? 'default' : 'outline'}
            onClick={() => switchTab('recursos')}
          >
            <Zap className="mr-1.5 h-4 w-4" />
            Recursos ({RECURSOS_PRESETS.length})
          </Button>
          <Button
            size="sm"
            variant={tab === 'ataques' ? 'default' : 'outline'}
            onClick={() => switchTab('ataques')}
          >
            <Sword className="mr-1.5 h-4 w-4" />
            Ataques ({ATAQUES_PRESETS.length})
          </Button>
          <Button
            size="sm"
            variant={tab === 'condicoes' ? 'default' : 'outline'}
            onClick={() => switchTab('condicoes')}
          >
            <Flame className="mr-1.5 h-4 w-4" />
            Condições ({CONDICOES_5E.length})
          </Button>
          <Button
            size="sm"
            variant={tab === 'coc7e' ? 'default' : 'outline'}
            onClick={() => switchTab('coc7e')}
          >
            <BookOpen className="mr-1.5 h-4 w-4" />
            Cthulhu 7e ({COC_OCUPACOES_PRESETS.length + COC_PERICIAS_PRESETS.length + COC_ARMAS_PRESETS.length})
          </Button>
        </div>

        <Card className="glass">
          <CardContent className="flex flex-wrap items-center gap-3 pt-4">
            <div className="relative min-w-[220px] flex-1">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                aria-label="Buscar no compêndio"
                className="pl-8"
                placeholder="Buscar por nome, escola, classe, tipo, raridade ou ND..."
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setLimit(PAGE_SIZE)
                }}
              />
            </div>

            {tab === 'magias' && (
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

            {tab === 'itens' && (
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
                  aria-label="Filtrar por fonte"
                  className="rounded-md border bg-background px-2.5 py-2 text-xs"
                  value={fonteFilter}
                  onChange={(e) => setFonteFilter(e.target.value)}
                >
                  <option value="todos">Todas as fontes</option>
                  <option value="PHB 2024">PHB 2024</option>
                  <option value="DMG 5e">DMG 5e</option>
                  <option value="Zaman's Guide">Zaman&apos;s Guide</option>
                </select>
              </>
            )}
          </CardContent>
        </Card>

        {tab === 'monstros' && (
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

        {tab === 'magias' && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {magias.slice(0, limit).map((mg) => (
                <Card key={mg.nome} className="glass animate-card-in">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">{mg.nome}</CardTitle>
                      <Badge variant="secondary">
                        {mg.nivel === 0 ? 'Truque' : `${mg.nivel}º`}
                      </Badge>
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

        {tab === 'itens' && (
          <>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {itens.slice(0, limit).map((it) => (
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
            {itens.length > limit && (
              <div className="flex justify-center pt-2">
                <Button variant="outline" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                  Mostrar mais itens ({itens.length - limit} restantes)
                </Button>
              </div>
            )}
          </>
        )}

        {tab === 'recursos' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recursos.map((r) => (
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
                  {r.fonte && <Badge variant="outline">{r.fonte}</Badge>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {tab === 'ataques' && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ataques.map((a) => (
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
                  {a.fonte && <Badge variant="outline">{a.fonte}</Badge>}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {tab === 'condicoes' && (
          <div className="flex flex-wrap gap-2">
            {condicoes.map((c) => (
              <Badge key={c} variant="secondary" className="px-3 py-1.5 text-sm">
                {c}
              </Badge>
            ))}
          </div>
        )}

        {tab === 'coc7e' && (
          <div className="space-y-6">
            <section className="space-y-2">
              <h2 className="text-base font-bold">Ocupações ({COC_OCUPACOES_PRESETS.length})</h2>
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
                    <CardContent className="text-xs text-muted-foreground">
                      {o.pericias}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold">Armas — Anos 1920 &amp; Moderna ({COC_ARMAS_PRESETS.length})</h2>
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
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold">Perícias ({COC_PERICIAS_PRESETS.length})</h2>
              <div className="flex flex-wrap gap-2">
                {COC_PERICIAS_PRESETS.filter((s) => !q || s.nome.toLowerCase().includes(q)).map((s) => (
                  <Badge key={s.nome} variant="outline" className="px-2.5 py-1 text-xs">
                    {s.nome} ({s.baseLabel})
                  </Badge>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  )
}
