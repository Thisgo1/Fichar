import { Link, useLocation } from 'react-router-dom'
import { BookOpen, Dices, Home, KeyRound, LogOut, Palette, ScrollText, Swords } from 'lucide-react'
import { useAuth } from '../auth/auth-context'
import { buttonVariants } from '@/components/ui/button'

const NAV_ITEMS = [
  { to: '/', label: 'Início', icon: Home, match: (p: string) => p === '/' },
  { to: '/sheets', label: 'Fichas', icon: ScrollText, match: (p: string) => p.startsWith('/sheets') },
  { to: '/mesas', label: 'Mesas', icon: Swords, match: (p: string) => p.startsWith('/mesas') },
  { to: '/compendio', label: 'Compêndio', icon: BookOpen, match: (p: string) => p.startsWith('/compendio') },
  { to: '/montador', label: 'Montador', icon: Palette, match: (p: string) => p.startsWith('/montador') },
]

export function AppHeader() {
  const { user, logout } = useAuth()
  const { pathname } = useLocation()

  return (
    <header className="sticky top-0 z-30 border-b bg-background/95 px-3 pb-2.5 pt-[max(0.625rem,env(safe-area-inset-top))] backdrop-blur-md sm:px-6 sm:py-3">
      <div className="mx-auto flex max-w-6xl flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <div className="flex items-center justify-between gap-3 sm:justify-start sm:gap-6">
          <Link to="/" className="flex items-center gap-2.5 text-foreground hover:opacity-90">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Dices className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-lg font-bold leading-none">Fichar</span>
              <span className="hidden text-[11px] text-muted-foreground sm:block">
                D&amp;D 5e / 5.5 · Cthulhu 7e
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-1.5 sm:hidden">
            <Link
              to="/conta"
              className={buttonVariants({
                variant: pathname === '/conta' ? 'secondary' : 'ghost',
                size: 'sm',
                className: 'min-h-10 px-2.5',
              })}
              aria-label="Minha conta e senha"
            >
              <KeyRound className="h-4 w-4" />
              <span className="text-xs">Conta</span>
            </Link>
            <button
              type="button"
              className={buttonVariants({ variant: 'outline', size: 'sm', className: 'min-h-10 px-2.5' })}
              onClick={logout}
              aria-label="Sair"
            >
              <LogOut className="h-4 w-4" />
              <span className="text-xs">Sair</span>
            </button>
          </div>
        </div>

        <nav
          className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 gap-1 border-t bg-background/95 px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))] backdrop-blur-md sm:static sm:z-auto sm:flex sm:w-auto sm:flex-1 sm:items-center sm:gap-1 sm:border-0 sm:bg-transparent sm:p-0"
          aria-label="Navegação principal"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const active = item.match(pathname)
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? 'page' : undefined}
                className={buttonVariants({
                  variant: active ? 'secondary' : 'ghost',
                  size: 'sm',
                  className: 'h-auto min-h-11 flex-col gap-0.5 px-1.5 py-1.5 sm:min-h-0 sm:flex-row sm:gap-1.5 sm:px-3 sm:py-1.5',
                })}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="text-[11px] leading-none sm:text-sm sm:leading-normal">{item.label}</span>
              </Link>
            )
          })}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          {user?.name && (
            <span className="hidden text-sm text-muted-foreground md:inline">
              Olá, <strong className="text-foreground">{user.name}</strong>
            </span>
          )}
          <Link
            to="/conta"
            className={buttonVariants({
              variant: pathname === '/conta' ? 'secondary' : 'ghost',
              size: 'sm',
            })}
            aria-label="Minha conta e senha"
          >
            <KeyRound className="h-4 w-4" />
            <span>Conta</span>
          </Link>
          <button
            type="button"
            className={buttonVariants({ variant: 'outline', size: 'sm' })}
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            <span>Sair</span>
          </button>
        </div>
      </div>
    </header>
  )
}
