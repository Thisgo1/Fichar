import { Link } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'
import { buttonVariants } from '@/components/ui/button'

export function HomePage() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="flex items-center justify-between border-b p-6">
        <h1 className="text-2xl font-bold">Fichar</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">{user?.name}</span>
          <button className={buttonVariants({ variant: 'outline' })} onClick={logout}>
            Sair
          </button>
        </div>
      </header>
      <main className="mx-auto max-w-4xl p-6">
        <nav className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Link to="/sheets" className={buttonVariants({ variant: 'outline' }) + ' h-auto flex-col gap-1 p-6'}>
            <span className="text-lg font-semibold">Minhas fichas</span>
            <span className="text-sm font-normal text-muted-foreground">
              Crie e gerencie seus personagens
            </span>
          </Link>
          <Link to="/mesas" className={buttonVariants({ variant: 'outline' }) + ' h-auto flex-col gap-1 p-6'}>
            <span className="text-lg font-semibold">Minhas mesas</span>
            <span className="text-sm font-normal text-muted-foreground">
              Crie uma mesa ou entre com um código de convite
            </span>
          </Link>
          <Link to="/compendio" className={buttonVariants({ variant: 'outline' }) + ' h-auto flex-col gap-1 p-6 sm:col-span-2'}>
            <span className="text-lg font-semibold">Compêndio D&amp;D 5e / 5.5 &amp; Zaman&apos;s Guide</span>
            <span className="text-sm font-normal text-muted-foreground">
              Explore 344 monstros, 270 magias, 188 itens &amp; armas, recursos e condições
            </span>
          </Link>
        </nav>
        <p className="mt-8 text-sm text-muted-foreground">
          Mesas, combate e fichas de monstros chegam nas próximas fases.
        </p>
      </main>
    </div>
  )
}
