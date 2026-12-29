import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { useAuth } from '../auth/auth-context'
import { ApiError, apiFetch } from '../lib/api'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''
  const { user, refreshUser } = useAuth()

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
    token ? 'loading' : 'error',
  )
  const [error, setError] = useState<string | null>(
    token ? null : 'Token de verificação ausente.',
  )

  useEffect(() => {
    if (!token) return

    let active = true
    apiFetch<void>('/auth/verify-email', {
      method: 'POST',
      body: { token },
    })
      .then(async () => {
        if (!active) return
        setStatus('success')
        await refreshUser().catch(() => undefined)
      })
      .catch((err) => {
        if (!active) return
        setStatus('error')
        setError(err instanceof ApiError ? err.message : 'Não foi possível verificar o e-mail.')
      })

    return () => {
      active = false
    }
  }, [token, refreshUser])

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm text-center">
        <CardHeader>
          <CardTitle>Verificação de e-mail</CardTitle>
          <CardDescription>Confirmação do endereço cadastrado no Fichar</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-3">
          {status === 'loading' && (
            <>
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">Validando seu link de confirmação...</p>
            </>
          )}
          {status === 'success' && (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <p className="text-sm text-muted-foreground">
                Seu e-mail foi confirmado com sucesso!
              </p>
            </>
          )}
          {status === 'error' && (
            <>
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                <AlertCircle className="h-6 w-6" />
              </div>
              <p className="text-sm text-destructive">{error}</p>
            </>
          )}
        </CardContent>
        <CardFooter>
          <Link to={user ? '/conta' : '/login'} className="w-full">
            <Button className="w-full">{user ? 'Ir para Minha Conta' : 'Ir para o login'}</Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  )
}
