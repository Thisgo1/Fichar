import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowUpCircle, Check } from 'lucide-react'
import { getMesa, regenerarInvite, removeMember, updateMesaNivel } from '../lib/mesas-api'
import { useAuth } from '../auth/auth-context'
import type { MesaDto, MembroDto } from '../mesas/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { CardGridSkeleton, LoadingStatus, SkeletonContainer } from '@/components/ui/skeleton'

function memberSummary(member: MembroDto): string | null {
  const { race, class: cls, level } = member.sheet
  const parts = [race, cls].filter(Boolean).join(' · ')
  const withLevel = cls ? `${parts} (nível ${level ?? '?'})` : parts
  return withLevel || null
}

export function MesaLobbyPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [mesa, setMesa] = useState<MesaDto | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copiedCode, setCopiedCode] = useState(false)
  const [levelInput, setLevelInput] = useState(1)
  const [levelFeedback, setLevelFeedback] = useState<string | null>(null)

  useEffect(() => {
    if (!id) return
    getMesa(id)
      .then((data) => {
        setMesa(data)
        if (data.nivel != null) setLevelInput(data.nivel)
      })
      .catch(() => setError('Não foi possível carregar a mesa.'))
  }, [id])

  async function handleRegenerate(): Promise<void> {
    if (!id) return
    const updated = await regenerarInvite(id)
    setMesa(updated)
  }

  async function handleCopy(): Promise<void> {
    if (mesa?.inviteCode) {
      await navigator.clipboard?.writeText(mesa.inviteCode).catch(() => {})
      setCopiedCode(true)
      window.setTimeout(() => setCopiedCode(false), 2000)
    }
  }

  async function handleSetNivel(nextNivel: number | null): Promise<void> {
    if (!id) return
    const updated = await updateMesaNivel(id, nextNivel)
    setMesa(updated)
    if (updated.nivel != null) {
      setLevelInput(updated.nivel)
      setLevelFeedback(`Mesa no Nível ${updated.nivel}! Fichas sincronizadas.`)
    } else {
      setLevelFeedback('Nível fixo removido.')
    }
    window.setTimeout(() => setLevelFeedback(null), 2600)
  }

  async function handleRemove(member: MembroDto): Promise<void> {
    if (!id || !window.confirm(`Remover ${member.userName} da mesa?`)) return
    await removeMember(id, member.userId)
    setMesa(await getMesa(id))
  }

  async function handleLeave(): Promise<void> {
    if (!id || !user) return
    if (!window.confirm('Sair desta mesa?')) return
    await removeMember(id, user.id)
    navigate('/mesas')
  }

  if (error) {
    return <p className="text-sm text-destructive">{error}</p>
  }

  if (!mesa) {
    return (
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
        <LoadingStatus loading message="Carregando lobby da mesa..." />
        <SkeletonContainer className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <h2 className="w-48 text-xl font-bold">Nome da mesa</h2>
              <span data-skeleton-chip="" className="rounded-full px-2.5 py-0.5 text-xs">
                Nível da Mesa: 5
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" size="sm">
                Abrir Mesa ao Vivo
              </Button>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">
                <h3>Convite da mesa</h3>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap items-center gap-3">
              <span data-skeleton-chip="" className="rounded-md px-3 py-1.5 text-sm font-mono">
                K7X2MQ
              </span>
              <Button type="button" variant="outline" size="sm">
                Copiar convite
              </Button>
            </CardContent>
          </Card>

          <CardGridSkeleton count={3} showAvatar />
        </SkeletonContainer>
      </div>
    )
  }

  const isMestre = mesa.role === 'MESTRE'

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-xl font-bold">{mesa.name}</h2>
          {mesa.nivel != null && (
            <span className="rounded-full border border-primary/40 bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary">
              Nível da Mesa: {mesa.nivel}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button asChild size="sm">
            <Link to={`/mesas/${mesa.id}/ao-vivo`}>Abrir Mesa ao Vivo</Link>
          </Button>
          {isMestre ? (
            <span className="text-xs font-semibold text-primary">Mestre</span>
          ) : (
            <Button variant="outline" size="sm" onClick={handleLeave}>
              Sair da mesa
            </Button>
          )}
        </div>
      </div>

      {isMestre && mesa.inviteCode && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Código do convite</CardTitle>
          </CardHeader>
          <CardContent className="flex items-center justify-between gap-3">
            <p className="font-mono text-lg tracking-widest">{mesa.inviteCode}</p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className={copiedCode ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : undefined}
                onClick={handleCopy}
              >
                {copiedCode ? (
                  <>
                    <Check className="mr-1 h-3.5 w-3.5" />
                    Copiado!
                  </>
                ) : (
                  'Copiar código'
                )}
              </Button>
              <Button variant="outline" size="sm" onClick={handleRegenerate}>
                Regenerar convite
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {isMestre && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-2 text-base">
              <span>Nível da Mesa (Opcional)</span>
              {levelFeedback && (
                <span role="status" aria-live="polite" className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                  ✓ {levelFeedback}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">
              {mesa.nivel != null
                ? `Os personagens desta mesa seguem o Nível ${mesa.nivel}.`
                : 'Sem nível fixo — cada personagem evolui livremente.'}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {mesa.nivel != null && mesa.nivel < 20 && (
                <Button type="button" size="sm" onClick={() => handleSetNivel(mesa.nivel! + 1)}>
                  <ArrowUpCircle className="mr-1.5 h-4 w-4" />
                  Subir nível ({mesa.nivel} → {mesa.nivel + 1})
                </Button>
              )}
              <Input
                aria-label="Definir nível da mesa"
                type="number"
                min={1}
                max={20}
                value={levelInput}
                onChange={(e) => setLevelInput(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
                className="h-8 w-16 text-xs"
              />
              <Button type="button" size="sm" variant="outline" onClick={() => handleSetNivel(levelInput)}>
                Aplicar nível
              </Button>
              {mesa.nivel != null && (
                <Button type="button" size="sm" variant="ghost" onClick={() => handleSetNivel(null)}>
                  Remover nível fixo
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Membros</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          {mesa.members.length === 0 ? (
            <p className="text-sm text-muted-foreground">Ninguém entrou na mesa ainda.</p>
          ) : (
            mesa.members.map((member) => {
              const summary = memberSummary(member)
              return (
                <div key={member.id} className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-col">
                    <span className="font-medium">
                      {member.userName}
                      {member.role === 'MESTRE' && (
                        <span className="ml-2 text-xs text-muted-foreground">(mestre)</span>
                      )}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {member.sheet.name}
                      {summary ? ` · ${summary}` : ''}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      to={`/sheets/${member.sheet.id}`}
                      className="text-sm text-primary underline"
                      aria-label={`Ficha de ${member.sheet.name}`}
                    >
                      Ficha de {member.sheet.name}
                    </Link>
                    {isMestre && member.role === 'JOGADOR' && (
                      <Button variant="ghost" size="sm" onClick={() => handleRemove(member)}>
                        Remover {member.userName}
                      </Button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </CardContent>
      </Card>
    </div>
  )
}
