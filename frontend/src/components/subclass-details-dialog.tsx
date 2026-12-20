import { useEffect, useId } from 'react'
import { Check, Sparkles, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SUBCLASSES_2024 } from '@/data/compendio-5e'
import { SUBCLASSES_DETALHES, type SubclasseDetalhes } from '@/data/subclasses-5e-detalhes'

interface SubclassDetailsDialogProps {
  open: boolean
  onClose: () => void
  classe: string
  selectedSubclass: string
  onSelectSubclass?: (subclassName: string) => void
}

export function SubclassDetailsDialog({
  open,
  onClose,
  classe,
  selectedSubclass,
  onSelectSubclass,
}: SubclassDetailsDialogProps) {
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  if (!open) return null

  const subclassNames = classe
    ? (SUBCLASSES_2024[classe] ?? [])
    : selectedSubclass && SUBCLASSES_DETALHES[selectedSubclass]
      ? [selectedSubclass]
      : []

  const items: SubclasseDetalhes[] = subclassNames.map((nome) => {
    return (
      SUBCLASSES_DETALHES[nome] ?? {
        nome,
        classe: classe || 'Classe',
        nivelDesbloqueio: 3,
        papel: 'Subclasse',
        resumo: 'Detalhes desta subclasse ainda não cadastrados no compêndio.',
        habilidades: [],
      }
    )
  })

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
      <div className="glass relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-2xl">
        <div className="flex items-start justify-between gap-4 border-b px-5 py-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" />
              <span className="text-xs font-semibold uppercase tracking-wider text-primary">
                Subclasses {classe ? `de ${classe}` : ''}
              </span>
            </div>
            <h3 id={titleId} className="mt-1 text-lg font-bold tracking-tight">
              {classe ? `Escolha e compare as subclasses de ${classe}` : 'Detalhes da subclasse'}
            </h3>
          </div>
          <Button type="button" variant="ghost" size="sm" onClick={onClose} aria-label="Fechar">
            <X className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Selecione uma classe primeiro para visualizar as subclasses disponíveis.
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              {items.map((det) => {
                const isSelected = selectedSubclass === det.nome
                return (
                  <div
                    key={det.nome}
                    className={`rounded-xl border p-4 transition-colors ${
                      isSelected
                        ? 'border-primary bg-primary/5 shadow-xs'
                        : 'border-border bg-background/60 hover:border-primary/40'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h4 className="text-base font-bold text-foreground">{det.nome}</h4>
                          <span className="rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-secondary-foreground">
                            {det.papel}
                          </span>
                          <span className="rounded-md border border-border px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
                            Desbloqueia no Nv {det.nivelDesbloqueio}
                          </span>
                        </div>
                        <p className="mt-1.5 text-sm text-muted-foreground">{det.resumo}</p>
                      </div>

                      {onSelectSubclass && (
                        <Button
                          type="button"
                          size="sm"
                          variant={isSelected ? 'default' : 'outline'}
                          onClick={() => {
                            onSelectSubclass(det.nome)
                            onClose()
                          }}
                        >
                          {isSelected ? (
                            <>
                              <Check className="mr-1 h-3.5 w-3.5" />
                              Selecionada
                            </>
                          ) : (
                            'Escolher subclasse'
                          )}
                        </Button>
                      )}
                    </div>

                    {det.habilidades.length > 0 && (
                      <div className="mt-3 grid grid-cols-1 gap-2 border-t pt-3 sm:grid-cols-2">
                        {det.habilidades.map((hab) => (
                          <div
                            key={`${det.nome}-${hab.nivel}-${hab.nome}`}
                            className="rounded-lg border bg-background/70 p-2.5 text-xs"
                          >
                            <div className="flex items-center gap-1.5 font-semibold text-foreground">
                              <span className="rounded bg-primary/15 px-1.5 py-0.5 text-[10px] font-bold text-primary">
                                Nv {hab.nivel}
                              </span>
                              <span>{hab.nome}</span>
                            </div>
                            <p className="mt-1 leading-relaxed text-muted-foreground">{hab.descricao}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end border-t bg-muted/20 px-5 py-3">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Fechar
          </Button>
        </div>
      </div>
    </div>
  )
}
