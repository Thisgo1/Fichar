import { useEffect, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { createMesa, listMesas } from '../lib/mesas-api'
import { ApiError } from '../lib/api'
import type { MesaSummaryDto } from '../mesas/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CardGridSkeleton, LoadingStatus, SkeletonContainer } from '@/components/ui/skeleton'

function normalizeCode(raw: string): string {
  return raw.trim().toUpperCase()
}

export function MesasPage() {
  const navigate = useNavigate()
  const [mesas, setMesas] = useState<MesaSummaryDto[] | null>(null)
  const [nome, setNome] = useState('')
  const [usarNivelMesa, setUsarNivelMesa] = useState(false)
  const [nivelInicial, setNivelInicial] = useState(1)
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    listMesas().then(setMesas).catch(() => setMesas([]))
  }, [])

  async function handleCreate(event: FormEvent) {
    event.preventDefault()
    if (!nome.trim()) return
    setError(null)
    try {
      const mesa = await createMesa(
        usarNivelMesa ? { name: nome.trim(), nivel: nivelInicial } : { name: nome.trim() },
      )
      navigate(`/mesas/${mesa.id}`)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível criar a mesa')
    }
  }

  function handleJoin(event: FormEvent) {
    event.preventDefault()
    const normalized = normalizeCode(code)
    if (!normalized) return
    navigate(`/mesas/entrar/${normalized}`)
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
      <h2 className="text-xl font-bold">Minhas mesas</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Criar mesa</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleCreate} className="flex flex-col gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="nova-mesa">Nome da mesa</Label>
                <Input id="nova-mesa" value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: Dragon Heist" />
              </div>
              <div className="flex flex-col gap-2 rounded-lg border bg-background/50 p-2.5">
                <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-foreground">
                  <input
                    type="checkbox"
                    className="h-4 w-4 accent-primary"
                    checked={usarNivelMesa}
                    onChange={(e) => setUsarNivelMesa(e.target.checked)}
                  />
                  Definir nível da mesa (opcional)
                </label>
                {usarNivelMesa && (
                  <div className="flex items-center gap-2">
                    <Label htmlFor="nivel-inicial-mesa" className="text-xs text-muted-foreground">
                      Nível inicial:
                    </Label>
                    <Input
                      id="nivel-inicial-mesa"
                      type="number"
                      min={1}
                      max={20}
                      value={nivelInicial}
                      onChange={(e) => setNivelInicial(Math.min(20, Math.max(1, Number(e.target.value) || 1)))}
                      className="h-8 w-20 text-xs"
                    />
                  </div>
                )}
              </div>
              {error && <p className="text-sm text-destructive">{error}</p>}
              <Button type="submit" disabled={!nome.trim()}>Criar mesa</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Entrar com código</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleJoin} className="flex flex-col gap-3">
              <div className="flex flex-col gap-2">
                <Label htmlFor="codigo-convite">Código do convite</Label>
                <Input
                  id="codigo-convite"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="K7X2MQ"
                  className="uppercase"
                />
              </div>
              <Button type="submit" variant="outline" disabled={!code.trim()}>Entrar com código</Button>
            </form>
          </CardContent>
        </Card>
      </div>

      <LoadingStatus loading={mesas === null} message="Carregando mesas..." />
      {mesas === null ? (
        <SkeletonContainer>
          <CardGridSkeleton count={3} />
        </SkeletonContainer>
      ) : mesas.length === 0 ? (
        <p className="text-muted-foreground">Nenhuma mesa ainda. Crie uma ou entre com um código.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {mesas.map((mesa) => (
            <Card key={mesa.id}>
              <CardHeader>
                <CardTitle>{mesa.name}</CardTitle>
              </CardHeader>
              <CardContent className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {mesa.role === 'MESTRE' ? 'Mestre' : 'Jogador'}
                  {mesa.nivel != null ? ` · Nível ${mesa.nivel}` : ''} · {mesa.memberCount} membro
                  {mesa.memberCount === 1 ? '' : 's'}
                </span>
                <Link to={`/mesas/${mesa.id}`} className="text-sm text-primary underline">
                  Abrir
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
