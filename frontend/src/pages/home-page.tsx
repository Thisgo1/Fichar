import { useAuth } from '../auth/auth-context'
import { Button } from '@/components/ui/button'

export function HomePage() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-background p-8 text-foreground">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Fichar</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">{user?.name}</span>
          <Button variant="outline" onClick={logout}>
            Sair
          </Button>
        </div>
      </header>
      <main className="mt-12">
        <p className="text-muted-foreground">
          Bem-vindo, {user?.name}! Suas fichas e mesas aparecerão aqui nas próximas fases.
        </p>
      </main>
    </div>
  )
}
