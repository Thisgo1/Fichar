import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getMesa, regenerarInvite, removeMember } from '../lib/mesas-api'
import { useAuth } from '../auth/auth-context'
import type { MesaDto, MembroDto } from '../mesas/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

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

  useEffect(() => {
    if (!id) return
    getMesa(id).then(setMesa).catch(() => setError('Não foi possível carregar a mesa.'))
  }, [id])

  async function handleRegenerate(): Promise<void> {
    if (!id) return
    const updated = await regenerarInvite(id)
    setMesa(updated)
  }

  async function handleCopy(): Promise<void> {
    if (mesa?.inviteCode) {
      await navigator.clipboard?.writeText(mesa.inviteCode).catch(() => {})
    }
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
    return <p className="text-muted-foreground">Carregando...</p>
  }

  const isMestre = mesa.role === 'MESTRE'

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{mesa.name}</h2>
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
              <Button variant="outline" size="sm" onClick={handleCopy}>
                Copiar código
              </Button>
              <Button variant="outline" size="sm" onClick={handleRegenerate}>
                Regenerar convite
              </Button>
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
