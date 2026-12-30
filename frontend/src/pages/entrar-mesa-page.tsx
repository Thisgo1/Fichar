import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { getConvitePreview, joinMesa } from '../lib/mesas-api'
import { listSheets } from '../lib/sheets-api'
import { ApiError } from '../lib/api'
import type { ConvitePreviewDto } from '../mesas/types'
import type { SheetDto } from '../sheets/types'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingStatus, SkeletonContainer } from '@/components/ui/skeleton'

export function EntrarMesaPage() {
  const { code } = useParams<{ code: string }>()
  const navigate = useNavigate()
  const [preview, setPreview] = useState<ConvitePreviewDto | null>(null)
  const [sheets, setSheets] = useState<SheetDto[]>([])
  const [selected, setSelected] = useState<string>('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!code) return
    Promise.all([getConvitePreview(code), listSheets()])
      .then(([p, s]) => {
        setPreview(p)
        setSheets(s)
        if (s.length === 1) setSelected(s[0].id)
      })
      .catch((err: unknown) => setError(err instanceof ApiError ? err.message : 'Convite inválido'))
  }, [code])

  async function handleJoin(): Promise<void> {
    if (!preview || !selected || !code) return
    setSubmitting(true)
    try {
      await joinMesa(preview.mesaId, { sheetId: selected, code })
      navigate(`/mesas/${preview.mesaId}`)
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Não foi possível entrar na mesa')
    } finally {
      setSubmitting(false)
    }
  }

  if (error && !preview) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-sm text-destructive">{error}</p>
        <Link to="/mesas" className="text-sm text-primary underline">
          Voltar para as mesas
        </Link>
      </div>
    )
  }

  if (!preview) {
    return (
      <div className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
        <LoadingStatus loading message="Carregando convite da mesa..." />
        <SkeletonContainer>
          <Card>
            <CardHeader>
              <CardTitle>
                <h2>Nome da mesa</h2>
              </CardTitle>
              <CardDescription>
                <p data-skeleton-lines="1">Mesa de Mestre · 3 membros</p>
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <p data-skeleton-lines="1" className="text-sm">
                Com qual ficha você quer entrar?
              </p>
              <ul className="flex flex-col gap-2">
                {[0, 1].map((idx) => (
                  <li key={idx} className="text-sm">
                    <span>Personagem disponível</span>
                  </li>
                ))}
              </ul>
              <Button type="button">Entrar na mesa</Button>
            </CardContent>
          </Card>
        </SkeletonContainer>
      </div>
    )
  }

  const joinable =
    preview.role === 'MESTRE'
      ? sheets.filter((s) => s.kind === 'PERSONAGEM' || s.kind === 'NPC')
      : sheets.filter((s) => s.kind === 'PERSONAGEM')

  return (
    <div className="mx-auto flex w-full max-w-xl flex-col gap-4 p-6">
      <Card>
        <CardHeader>
          <CardTitle>{preview.name}</CardTitle>
          <CardDescription>
            Mesa de {preview.ownerName} · {preview.memberCount} {preview.memberCount === 1 ? 'membro' : 'membros'}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="text-sm">Com qual ficha você quer entrar?</p>
          {joinable.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Você ainda não tem fichas que possam entrar aqui.{' '}
              <Link to="/sheets/new" className="text-primary underline">
                Crie uma ficha
              </Link>{' '}
              e volte aqui.
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {joinable.map((sheet) => (
                <label key={sheet.id} htmlFor={`ficha-${sheet.id}`} className="flex items-center gap-2 text-sm">
                  <input
                    id={`ficha-${sheet.id}`}
                    type="radio"
                    name="ficha"
                    value={sheet.id}
                    checked={selected === sheet.id}
                    onChange={() => setSelected(sheet.id)}
                  />
                  {sheet.name}
                </label>
              ))}
            </div>
          )}
          {error && <p className="text-sm text-destructive">{error}</p>}
          <Button onClick={handleJoin} disabled={!selected || submitting}>
            {submitting ? 'Entrando...' : 'Entrar na mesa'}
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}
