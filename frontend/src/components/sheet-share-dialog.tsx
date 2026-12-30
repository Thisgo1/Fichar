import { useEffect, useId, useState, type FormEvent } from 'react'
import { Share2, Trash2, UserPlus, X } from 'lucide-react'
import { ApiError } from '@/lib/api'
import { listSheetShares, removeSheetShare, shareSheet } from '@/lib/sheets-api'
import type { SheetShareDto } from '@/sheets/types'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { LoadingStatus, SkeletonContainer } from '@/components/ui/skeleton'

interface SheetShareDialogProps {
  sheet: { id: string; name: string } | null
  onClose: () => void
}

export function SheetShareDialog({ sheet, onClose }: SheetShareDialogProps) {
  const titleId = useId()
  const [shares, setShares] = useState<SheetShareDto[]>([])
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [canEdit, setCanEdit] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<string | null>(null)

  useEffect(() => {
    if (!sheet) return
    setLoading(true)
    setError(null)
    setFeedback(null)
    listSheetShares(sheet.id)
      .then(setShares)
      .catch((err: unknown) => {
        setError(err instanceof ApiError ? err.message : 'Não foi possível carregar os compartilhamentos.')
      })
      .finally(() => setLoading(false))
  }, [sheet])

  useEffect(() => {
    if (!sheet) return
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [sheet, onClose])

  if (!sheet) return null

  async function handleSubmit(event: FormEvent): Promise<void> {
    event.preventDefault()
    if (!sheet || !email.trim()) return
    setSubmitting(true)
    setError(null)
    setFeedback(null)
    try {
      const created = await shareSheet(sheet.id, { email: email.trim(), canEdit })
      setShares((prev) => {
        const exists = prev.some((s) => s.userId === created.userId)
        return exists
          ? prev.map((s) => (s.userId === created.userId ? created : s))
          : [...prev, created]
      })
      setEmail('')
      setFeedback(`Ficha compartilhada com ${created.userName}!`)
    } catch (err: unknown) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível compartilhar a ficha.')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleRemove(targetUserId: string): Promise<void> {
    if (!sheet) return
    setError(null)
    setFeedback(null)
    try {
      await removeSheetShare(sheet.id, targetUserId)
      setShares((prev) => prev.filter((s) => s.userId !== targetUserId))
    } catch (err: unknown) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível remover o compartilhamento.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="glass relative flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
              <Share2 className="h-3.5 w-3.5" />
              Compartilhar ficha
            </div>
            <h3 id={titleId} className="mt-1 truncate text-lg font-bold">
              {sheet.name}
            </h3>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Envie esta ficha para um jogador ou colega de mesa pelo e-mail da conta.
            </p>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onClose} aria-label="Fechar">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4">
          <form onSubmit={handleSubmit} className="flex flex-col gap-3 rounded-xl border bg-background/60 p-3.5">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="share-email" className="text-xs font-medium text-muted-foreground">
                E-mail do jogador ou mestre
              </Label>
              <Input
                id="share-email"
                type="email"
                required
                placeholder="jogador@exemplo.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <label className="flex cursor-pointer items-center gap-2 text-xs text-foreground">
              <input
                type="checkbox"
                checked={canEdit}
                onChange={(e) => setCanEdit(e.target.checked)}
                className="h-4 w-4 rounded border-input accent-primary"
              />
              <span>Permitir editar esta ficha (ideal para personagens prontos de campanha)</span>
            </label>

            {error && <p className="text-xs text-destructive">{error}</p>}
            {feedback && <p className="text-xs text-emerald-600 dark:text-emerald-400">{feedback}</p>}

            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={submitting}>
                <UserPlus className="mr-1.5 h-3.5 w-3.5" />
                {submitting ? 'Compartilhando...' : 'Compartilhar'}
              </Button>
            </div>
          </form>

          <div className="flex flex-col gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Com quem está compartilhada
            </h4>
            <LoadingStatus loading={loading} message="Carregando compartilhamentos..." />
            {loading ? (
              <SkeletonContainer>
                <ul className="divide-y rounded-xl border bg-background/60">
                  {[0, 1].map((idx) => (
                    <li key={idx} className="px-3 py-2.5 text-xs">
                      <span>Usuário compartilhado</span>
                    </li>
                  ))}
                </ul>
              </SkeletonContainer>
            ) : shares.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                Esta ficha ainda não foi compartilhada com ninguém.
              </p>
            ) : (
              <ul className="divide-y rounded-xl border bg-background/60">
                {shares.map((s) => (
                  <li key={s.id} className="flex items-center justify-between gap-3 px-3 py-2.5 text-xs">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-semibold text-foreground">{s.userName}</span>
                        <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-secondary-foreground">
                          {s.canEdit ? 'Pode editar' : 'Somente leitura'}
                        </span>
                      </div>
                      <p className="truncate text-muted-foreground">{s.userEmail}</p>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      aria-label={`Remover acesso de ${s.userName}`}
                      className="h-7 px-2 text-destructive"
                      onClick={() => handleRemove(s.userId)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="flex justify-end border-t bg-muted/20 px-5 py-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    </div>
  )
}
