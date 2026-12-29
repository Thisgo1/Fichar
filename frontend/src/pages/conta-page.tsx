import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  CheckCircle2,
  KeyRound,
  LogOut,
  MailWarning,
  Pencil,
  ShieldAlert,
  Trash2,
  User,
} from 'lucide-react'
import { useAuth } from '../auth/auth-context'
import { ApiError } from '../lib/api'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function ContaPage() {
  const { user, updateProfile, changePassword, logoutAll, resendVerification, deleteAccount } =
    useAuth()
  const navigate = useNavigate()

  // Perfil
  const [editingName, setEditingName] = useState(false)
  const [nameDraft, setNameDraft] = useState(user?.name ?? '')
  const [profileError, setProfileError] = useState<string | null>(null)
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null)
  const [savingProfile, setSavingProfile] = useState(false)

  // Verificação de e-mail
  const [verifyFeedback, setVerifyFeedback] = useState<string | null>(null)
  const [sendingVerify, setSendingVerify] = useState(false)

  // Alterar senha
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  // Sessões
  const [revokingSessions, setRevokingSessions] = useState(false)

  // Excluir conta
  const [showDeleteForm, setShowDeleteForm] = useState(false)
  const [deletePassword, setDeletePassword] = useState('')
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [deleting, setDeleting] = useState(false)

  async function handleSaveProfile(event: FormEvent) {
    event.preventDefault()
    setProfileError(null)
    setProfileSuccess(null)
    setSavingProfile(true)
    try {
      await updateProfile(nameDraft)
      setEditingName(false)
      setProfileSuccess('Nome atualizado com sucesso!')
    } catch (err) {
      setProfileError(err instanceof ApiError ? err.message : 'Erro inesperado')
    } finally {
      setSavingProfile(false)
    }
  }

  async function handleResendVerification() {
    setVerifyFeedback(null)
    setSendingVerify(true)
    try {
      const res = await resendVerification()
      setVerifyFeedback(
        res.alreadyVerified
          ? 'Seu e-mail já está verificado.'
          : 'E-mail de verificação enviado! Confira sua caixa de entrada.',
      )
    } catch (err) {
      setVerifyFeedback(err instanceof ApiError ? err.message : 'Erro ao reenviar verificação')
    } finally {
      setSendingVerify(false)
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSuccess(null)

    if (newPassword !== confirmPassword) {
      setError('As novas senhas não coincidem')
      return
    }

    setSubmitting(true)
    try {
      await changePassword(currentPassword, newPassword)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setSuccess('Senha alterada com sucesso!')
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Erro inesperado')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleLogoutAll() {
    setRevokingSessions(true)
    try {
      await logoutAll()
      navigate('/login')
    } finally {
      setRevokingSessions(false)
    }
  }

  async function handleDeleteAccount(event: FormEvent) {
    event.preventDefault()
    setDeleteError(null)
    setDeleting(true)
    try {
      await deleteAccount(deletePassword)
      navigate('/login')
    } catch (err) {
      setDeleteError(err instanceof ApiError ? err.message : 'Erro ao excluir conta')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <main className="mx-auto max-w-xl space-y-5 p-4 sm:space-y-6 sm:p-6">
      <Card className="glass animate-card-in">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <User className="h-5 w-5 text-primary" />
            Minha Conta
          </CardTitle>
          <CardDescription>Informações do seu perfil no Fichar</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background/50 px-3 py-2">
            <span className="text-muted-foreground">Nome</span>
            {editingName ? (
              <form onSubmit={handleSaveProfile} className="flex flex-1 items-center justify-end gap-2">
                <Input
                  aria-label="Novo nome"
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  minLength={2}
                  required
                  className="h-8 max-w-48"
                />
                <Button type="submit" size="sm" disabled={savingProfile}>
                  {savingProfile ? 'Salvando...' : 'Salvar'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setEditingName(false)
                    setNameDraft(user?.name ?? '')
                    setProfileError(null)
                  }}
                >
                  Cancelar
                </Button>
              </form>
            ) : (
              <div className="flex items-center gap-2">
                <span className="font-medium">{user?.name}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2"
                  aria-label="Editar nome"
                  onClick={() => {
                    setNameDraft(user?.name ?? '')
                    setEditingName(true)
                    setProfileSuccess(null)
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border bg-background/50 px-3 py-2">
            <span className="text-muted-foreground">Email</span>
            <div className="flex flex-wrap items-center gap-2">
              <span className="break-all font-medium">{user?.email}</span>
              {user?.emailVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                  <CheckCircle2 className="h-3 w-3" />
                  Verificado
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-600 dark:text-amber-400">
                  <MailWarning className="h-3 w-3" />
                  Não verificado
                </span>
              )}
            </div>
          </div>

          {!user?.emailVerified && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2">
              <span className="text-xs text-muted-foreground">
                Confirme seu e-mail para manter sua conta segura.
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleResendVerification}
                disabled={sendingVerify}
              >
                {sendingVerify ? 'Enviando...' : 'Reenviar verificação'}
              </Button>
            </div>
          )}

          {profileError && <p className="text-sm text-destructive">{profileError}</p>}
          {profileSuccess && (
            <p className="text-sm text-emerald-600 dark:text-emerald-400">{profileSuccess}</p>
          )}
          {verifyFeedback && <p className="text-xs text-muted-foreground">{verifyFeedback}</p>}
        </CardContent>
      </Card>

      <Card className="glass animate-card-in">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <KeyRound className="h-5 w-5 text-primary" />
            Alterar senha
          </CardTitle>
          <CardDescription>
            Informe sua senha atual e escolha uma nova senha com pelo menos 6 caracteres
          </CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit}>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="current-password">Senha atual</Label>
              <PasswordInput
                id="current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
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
            {success && <p className="text-sm text-emerald-600 dark:text-emerald-400">{success}</p>}
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Salvando...' : 'Salvar nova senha'}
            </Button>
          </CardFooter>
        </form>
      </Card>

      <Card className="glass animate-card-in">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ShieldAlert className="h-5 w-5 text-primary" />
            Segurança e Sessões
          </CardTitle>
          <CardDescription>
            Encerre todas as sessões ativas em outros navegadores ou dispositivos
          </CardDescription>
        </CardHeader>
        <CardFooter>
          <Button
            type="button"
            variant="outline"
            onClick={handleLogoutAll}
            disabled={revokingSessions}
          >
            <LogOut className="mr-2 h-4 w-4" />
            {revokingSessions ? 'Encerrando...' : 'Encerrar todas as sessões'}
          </Button>
        </CardFooter>
      </Card>

      <Card className="glass animate-card-in border-destructive/40">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg text-destructive">
            <Trash2 className="h-5 w-5" />
            Excluir conta
          </CardTitle>
          <CardDescription>
            Remove permanentemente sua conta, suas fichas e mesas onde você é Mestre. Esta ação não
            pode ser desfeita.
          </CardDescription>
        </CardHeader>
        {showDeleteForm ? (
          <form onSubmit={handleDeleteAccount}>
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="delete-password">Confirme sua senha atual</Label>
                <PasswordInput
                  id="delete-password"
                  required
                  value={deletePassword}
                  onChange={(e) => setDeletePassword(e.target.value)}
                />
              </div>
              {deleteError && <p className="text-sm text-destructive">{deleteError}</p>}
            </CardContent>
            <CardFooter className="flex gap-2">
              <Button type="submit" variant="destructive" disabled={deleting}>
                {deleting ? 'Excluindo...' : 'Confirmar exclusão'}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setShowDeleteForm(false)
                  setDeletePassword('')
                  setDeleteError(null)
                }}
              >
                Cancelar
              </Button>
            </CardFooter>
          </form>
        ) : (
          <CardFooter>
            <Button type="button" variant="destructive" onClick={() => setShowDeleteForm(true)}>
              Excluir minha conta
            </Button>
          </CardFooter>
        )}
      </Card>
    </main>
  )
}
