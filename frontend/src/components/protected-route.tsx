import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../auth/auth-context'

export function ProtectedRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return <p className="p-8 text-muted-foreground">Carregando...</p>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
