import { Link } from 'react-router-dom'
import {
  BookOpen,
  Dices,
  LogOut,
  Palette,
  Plus,
  ScrollText,
  Sparkles,
  Swords,
  UserPlus,
  Users,
} from 'lucide-react'
import { useAuth } from '../auth/auth-context'
import { buttonVariants } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export function HomePage() {
  const { user, logout } = useAuth()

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
              <p className="text-xs text-muted-foreground">Mesa Virtual · D&amp;D 5e &amp; 5.5 (2024)</p>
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

      <main className="mx-auto max-w-5xl space-y-8 p-6">
        <section className="glass animate-card-in relative overflow-hidden rounded-2xl border p-6 sm:p-8">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-xs font-semibold text-primary">
              <Sparkles className="h-3.5 w-3.5" />
              D&amp;D 5e · D&amp;D 5.5 (2024) · Zaman&apos;s Guide
            </span>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Sua mesa de RPG, fichas e compêndio em um só lugar
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              Crie personagens com Standard Array ou arquétipos prontos, gerencie combates ao vivo com
              iniciativa, rolador de dados 3D, inventário, grimório e consulte centenas de monstros e magias.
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
              <Link to="/montador" className={buttonVariants({ variant: 'secondary' })}>
                <Palette className="mr-1.5 h-4 w-4" />
                Montador Pixel Art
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
                  Monte sua ficha de D&amp;D 5.5 (2024) ou D&amp;D 5e com modificadores ao vivo e arquétipos.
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
                  Crie uma mesa, convide jogadores por código e controle combates ao vivo em tempo real.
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

        <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Card className="glass">
            <CardContent className="flex items-center gap-3 py-4">
              <Dices className="h-5 w-5 shrink-0 text-primary" />
              <div className="text-xs">
                <p className="font-semibold">Rolador 3D Three.js</p>
                <p className="text-muted-foreground">d4, d6, d8, d10, d12, d20 e d100 com faces gravadas</p>
              </div>
            </CardContent>
          </Card>
          <Card className="glass">
            <CardContent className="flex items-center gap-3 py-4">
              <Swords className="h-5 w-5 shrink-0 text-rose-500" />
              <div className="text-xs">
                <p className="font-semibold">Mesa Ao Vivo (SSE)</p>
                <p className="text-muted-foreground">Iniciativa manual, HP, condições, inventário e grimório</p>
              </div>
            </CardContent>
          </Card>
          <Card className="glass">
            <CardContent className="flex items-center gap-3 py-4">
              <Sparkles className="h-5 w-5 shrink-0 text-violet-500" />
              <div className="text-xs">
                <p className="font-semibold">D&amp;D 2024 + Zaman&apos;s Guide</p>
                <p className="text-muted-foreground">Maestrias de arma, origens e armas de fogo</p>
              </div>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  )
}
