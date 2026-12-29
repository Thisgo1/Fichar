import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { CheckCircle2 } from 'lucide-react'
import { ApiError, apiFetch } from '../lib/api'
import { PasswordInput, PasswordStrengthIndicator } from '@/components/password-input'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Label } from '@/components/ui/label'

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')?.trim() ?? ''

  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)

    if (newPassword !== confirmPassword) {
      setError('As senhas não coincidem')
      return
    }

    setSubmitting(true)
    try {
      await apiFetch<void>('/auth/reset-password', {
        method: 'POST',
        body: { token, newPassword },
      })
      setSuccess(true)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro inesperado')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle>Redefinir senha</CardTitle>
          <CardDescription>Escolha uma nova senha para acessar sua conta</CardDescription>
        </CardHeader>

        {!token ? (
          <>
            <CardContent>
              <p className="text-sm text-destructive">
                Link de recuperação inválido ou incompleto. Solicite um novo link.
              </p>
            </CardContent>
            <CardFooter>
              <Link to="/forgot-password" className="w-full">
                <Button className="w-full">Solicitar novo link</Button>
              </Link>
            </CardFooter>
          </>
        ) : success ? (
          <>
            <CardContent className="flex flex-col items-center gap-3 text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <p className="text-sm text-muted-foreground">
                Sua senha foi redefinida com sucesso. Todas as sessões anteriores foram encerradas.
              </p>
            </CardContent>
            <CardFooter>
              <Link to="/login" className="w-full">
                <Button className="w-full">Ir para o login</Button>
              </Link>
            </CardFooter>
          </>
        ) : (
          <form onSubmit={handleSubmit}>
            <CardContent className="flex flex-col gap-4">
              <div className="flex flex-col gap-2">
                <Label htmlFor="new-password">Nova senha</Label>
                <PasswordInput
                  id="new-password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
                <PasswordStrengthIndicator password={newPassword} />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="confirm-password">Confirmar nova senha</Label>
                <PasswordInput
                  id="confirm-password"
                  required
                  minLength={6}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
            </CardContent>
            <CardFooter className="flex flex-col gap-3">
              <Button type="submit" className="w-full" disabled={submitting}>
                {submitting ? 'Salvando...' : 'Redefinir senha'}
              </Button>
              <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground">
                Voltar para o login
              </Link>
            </CardFooter>
          </form>
        )}
      </Card>
    </div>
  )
}
