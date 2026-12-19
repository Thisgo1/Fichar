import { Link, useLocation } from 'react-router-dom'
import { BookOpen, Dices, Home, LogOut, ScrollText, Swords } from 'lucide-react'
import { useAuth } from '../auth/auth-context'
import { buttonVariants } from '@/components/ui/button'

const NAV_ITEMS = [
  { to: '/', label: 'Início', icon: Home, match: (p: string) => p === '/' },
  { to: '/sheets', label: 'Fichas', icon: ScrollText, match: (p: string) => p.startsWith('/sheets') },
  { to: '/mesas', label: 'Mesas', icon: Swords, match: (p: string) => p.startsWith('/mesas') },
  { to: '/compendio', label: 'Compêndio', icon: BookOpen, match: (p: string) => p.startsWith('/compendio') },
]

export function AppHeader() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()

  return (
    <header className="glass sticky top-0 z-30 border-b px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-6">
          <Link to="/" className="flex items-center gap-2.5 text-foreground hover:opacity-90">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Dices className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-lg font-bold leading-none">Fichar</span>
              <span className="hidden text-[11px] text-muted-foreground sm:block">
                D&amp;D 5e / 5.5 · Cthulhu 7e
              </span>
            </div>
          </Link>

          <nav className="flex items-center gap-1" aria-label="Navegação principal">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon
              const active = item.match(pathname)
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={buttonVariants({
                    variant: active ? 'secondary' : 'ghost',
                    size: 'sm',
                  })}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              )
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          {user?.name && (
            <span className="hidden text-sm text-muted-foreground md:inline">
              Olá, <strong className="text-foreground">{user.name}</strong>
            </span>
          )}
          <button
            type="button"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </div>
    </header>
  )
}
