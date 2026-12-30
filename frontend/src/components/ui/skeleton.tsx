import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface LoadingStatusProps {
  loading: boolean
  message?: string
}

/**
 * Persistent screen-reader status region kept outside the skeleton container.
 * Appends a non-breaking space when the same message repeats so VoiceOver re-announces it.
 */
export function LoadingStatus({ loading, message = 'Carregando conteúdo...' }: LoadingStatusProps) {
  const lastMessageRef = useRef('')
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    if (!loading) return
    const timer = window.setTimeout(() => {
      const next = message === lastMessageRef.current ? `${message}\u00A0` : message
      lastMessageRef.current = next
      setAnnouncement(next)
    }, 100)
    return () => window.clearTimeout(timer)
  }, [loading, message])

  return (
    <p className="sr-only" role="status" aria-live="polite">
      {loading ? announcement : ''}
    </p>
  )
}

interface SkeletonContainerProps {
  children: ReactNode
  className?: string
}

/**
 * Semantic skeleton container that marks placeholders busy, inert, and hidden from assistive tech.
 */
export function SkeletonContainer({ children, className }: SkeletonContainerProps) {
  return (
    <div className={cn('skeleton', className)} aria-busy="true" inert aria-hidden="true">
      {children}
    </div>
  )
}

interface CardGridSkeletonProps {
  count?: number
  className?: string
  showAvatar?: boolean
  showActions?: boolean
}

/**
 * Reusable grid of semantic Card skeletons for sheets, templates, and tables.
 */
export function CardGridSkeleton({
  count = 6,
  className,
  showAvatar = false,
  showActions = true,
}: CardGridSkeletonProps) {
  return (
    <div className={cn('grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3', className)}>
      {Array.from({ length: count }, (_, idx) => (
        <Card key={idx}>
          <CardHeader className="flex flex-row items-center gap-3 pb-3">
            {showAvatar && (
              <div
                data-skeleton-media=""
                className="h-12 w-12 shrink-0 rounded-xl"
              />
            )}
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span data-skeleton-chip="" className="w-20 rounded px-2 py-0.5 text-[11px]">
                Tipo
              </span>
              <CardTitle className="text-base">
                <h3>Nome da ficha</h3>
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <p data-skeleton-lines="1" className="text-sm text-muted-foreground">
              Resumo do item ou personagem
            </p>
            {showActions && (
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm">
                  Abrir
                </Button>
                <Button type="button" variant="outline" size="sm">
                  Editar
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

/**
 * Full-page shell skeleton used while authentication state is resolving.
 */
export function AppShellSkeleton() {
  return (
    <div className="min-h-screen pb-20 text-foreground sm:pb-0">
      <LoadingStatus loading message="Verificando sessão..." />
      <SkeletonContainer>
        <header className="border-b bg-background/70 backdrop-blur-md">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
            <div className="flex items-center gap-4">
              <span data-skeleton-chip="" className="rounded-md px-3 py-1 text-base font-bold">
                Fichar
              </span>
              <div className="hidden items-center gap-2 sm:flex">
                <Button type="button" variant="ghost" size="sm">
                  Fichas
                </Button>
                <Button type="button" variant="ghost" size="sm">
                  Mesas
                </Button>
                <Button type="button" variant="ghost" size="sm">
                  Compêndio
                </Button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="ghost" size="sm">
                Conta
              </Button>
            </div>
          </div>
        </header>
        <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-6">
          <div className="flex items-center justify-between">
            <h2 className="w-48 text-xl font-bold">Carregando página</h2>
            <Button type="button" size="sm">
              Ação principal
            </Button>
          </div>
          <CardGridSkeleton count={6} showAvatar />
        </main>
      </SkeletonContainer>
    </div>
  )
}
