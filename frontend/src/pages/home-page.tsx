import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  Dices,
  LogOut,
  Plus,
  ScrollText,
  Sparkles,
  Swords,
  UserPlus,
  Users,
} from 'lucide-react'
import { useAuth } from '../auth/auth-context'
import { listMesas } from '../lib/mesas-api'
import { listSheets } from '../lib/sheets-api'
import type { MesaSummaryDto } from '../mesas/types'
import { SHEET_KIND_LABELS, type SheetDto } from '../sheets/types'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function HomePage() {
  const { user, logout } = useAuth()
  const [recentSheets, setRecentSheets] = useState<SheetDto[]>([])
  const [recentMesas, setRecentMesas] = useState<MesaSummaryDto[]>([])

  useEffect(() => {
    listSheets()
      .then((list) => setRecentSheets(list.slice(0, 3)))
      .catch(() => setRecentSheets([]))
    listMesas()
      .then((list) => setRecentMesas(list.slice(0, 3)))
      .catch(() => setRecentMesas([]))
  }, [])

  return (
    <div className="min-h-screen text-foreground">
      <header className="glass sticky top-0 z-20 border-b px-6 py-4">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Dices className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold leading-none">Fichar</h1>
              <p className="text-xs text-muted-foreground">Mesa Virtual · D&amp;D 5e / 5.5 &amp; Chamado de Cthulhu 7e</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              Olá, <strong className="text-foreground">{user?.name}</strong>
            </span>
            <button className={buttonVariants({ variant: 'outline', size: 'sm' })} onClick={logout}>
              <LogOut className="mr-1.5 h-4 w-4" />
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl space-y-6 p-6">
        <section className="glass animate-card-in relative overflow-hidden rounded-2xl border p-6 sm:p-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              D&amp;D 5e · D&amp;D 5.5 (2024) · Chamado de Cthulhu 7e
            </span>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Sua mesa de RPG, fichas e compêndio em um só lugar
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              Crie personagens e investigadores em segundos, gerencie combates ao vivo com
              iniciativa, dados 3D, inventário e grimório, e consulte os livros direto no compêndio.
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link to="/sheets/new" className={buttonVariants({ variant: 'default' })}>
                <Plus className="mr-1.5 h-4 w-4" />
                Criar personagem
              </Link>
              <Link to="/mesas" className={buttonVariants({ variant: 'outline' })}>
                <Swords className="mr-1.5 h-4 w-4" />
                Minhas mesas
              </Link>
              <Link to="/compendio" className={buttonVariants({ variant: 'ghost' })}>
                <BookOpen className="mr-1.5 h-4 w-4" />
                Abrir compêndio
              </Link>
            </div>
          </div>
        </section>

        <nav className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link to="/sheets/new" className="group block">
            <Card className="glass animate-card-in h-full border-primary/30 transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <UserPlus className="h-5 w-5 text-primary" />
                  Criar Personagem
                </CardTitle>
                <CardDescription>
                  Monte sua ficha de D&amp;D 5.5 (2024), D&amp;D 5e ou Investigador de Cthulhu 7e.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/sheets" className="group block">
            <Card className="glass animate-card-in h-full transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <ScrollText className="h-5 w-5 text-amber-500" />
                  Minhas Fichas
                </CardTitle>
                <CardDescription>
                  Gerencie personagens, monstros, NPCs, familiares, itens e magias salvos.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/mesas" className="group block">
            <Card className="glass animate-card-in h-full transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Users className="h-5 w-5 text-emerald-500" />
                  Minhas Mesas
                </CardTitle>
                <CardDescription>
                  Crie uma mesa, convide jogadores por código e controle combates ao vivo.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>

          <Link to="/compendio" className="group block">
            <Card className="glass animate-card-in h-full transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <BookOpen className="h-5 w-5 text-sky-500" />
                  Compêndio de RPGs
                </CardTitle>
                <CardDescription>
                  D&amp;D 5e / 5.5 (2024), Zaman&apos;s Guide e Chamado de Cthulhu 7e separados por livro.
                </CardDescription>
              </CardHeader>
            </Card>
          </Link>
        </nav>

        {(recentSheets.length > 0 || recentMesas.length > 0) && (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card className="glass animate-card-in">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <ScrollText className="h-4 w-4 text-amber-500" />
                    Suas últimas fichas
                  </span>
                  <Link to="/sheets" className="text-xs font-medium text-primary hover:underline">
                    Ver todas
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentSheets.length === 0 ? (
                  <p className="text-xs text-muted-foreground">Nenhuma ficha criada ainda.</p>
                ) : (
                  recentSheets.map((s) => (
                    <Link
                      key={s.id}
                      to={`/sheets/${s.id}`}
                      className="flex items-center justify-between rounded-lg border bg-background/50 px-3 py-2 text-sm transition-colors hover:border-primary/40"
                    >
                      <span className="font-medium">{s.name}</span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        {SHEET_KIND_LABELS[s.kind]}
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>

            <Card className="glass animate-card-in">
              <CardHeader className="pb-3">
                <CardTitle className="flex items-center justify-between text-base">
                  <span className="flex items-center gap-2">
                    <Swords className="h-4 w-4 text-emerald-500" />
                    Suas mesas recentes
                  </span>
                  <Link to="/mesas" className="text-xs font-medium text-primary hover:underline">
                    Ver todas
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentMesas.length === 0 ? (
                  <p className="text-xs text-muted-foreground">Nenhuma mesa ainda.</p>
                ) : (
                  recentMesas.map((m) => (
                    <Link
                      key={m.id}
                      to={`/mesas/${m.id}/ao-vivo`}
                      className="flex items-center justify-between rounded-lg border bg-background/50 px-3 py-2 text-sm transition-colors hover:border-primary/40"
                    >
                      <span className="font-medium">{m.name}</span>
                      <span className="flex items-center gap-1 text-xs text-primary">
                        Mesa Ao Vivo
                        <ArrowRight className="h-3.5 w-3.5" />
                      </span>
                    </Link>
                  ))
                )}
              </CardContent>
            </Card>
          </section>
        )}
      </main>
    </div>
  )
}
