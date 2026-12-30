import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'
import { AppHeader } from './app-header'
import { AppShellSkeleton } from './ui/skeleton'

export function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return <AppShellSkeleton />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return (
    <div className="min-h-screen pb-20 text-foreground sm:pb-0">
      <AppHeader />
      <Outlet />
    </div>
  )
}
