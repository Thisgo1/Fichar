import { useEffect, useState, type ReactNode } from 'react'
import { Check, Dices, Info, X } from 'lucide-react'
import {
  RPG_ILLUSTRATIONS,
  RPG_PIXEL_ICONS,
  getRarityBadgeClass,
  inferFallbackBadge,
  inferRpgIllustration,
  rollCardDiceFormula,
  type CardRollOutcome,
  type RpgIllustrationKey,
} from '@/data/rpg-card-illustrations'

export interface ItemMagiaCardProps {
  /** Nome do item ou da magia exibido no topo esquerdo */
  name: string
  /** Valor de dano/fórmula (ex.: "1d8", "8d6", "2d4+2"). Se omitido, tenta inferir da descrição ou usa nível/CA/raridade */
  damage?: string | null
  /** Rótulo sob o selo circular no topo direito (padrão: "Dano", ou inferido quando sem dano) */
  badgeLabel?: string
  /** Texto da seção Descrição na base do card */
  description?: string | null
  /** Chave da ilustração do catálogo RPG (inferida automaticamente se omitida) */
  illustration?: RpgIllustrationKey | string | null
  /** Caminho opcional de ícone em pixel art para sobrepor a ilustração padrão */
  pixelIcon?: string | null
  /** Tipo de ficha para ajudar na inferência visual ('ITEM' | 'MAGIA') */
  kind?: 'ITEM' | 'MAGIA'
  /** Subtítulo curto abaixo do nome (ex.: "Arma · Raro" ou "3º Círculo · Evocação") */
  subtitle?: string | null
  /** Metadados auxiliares para fallback do selo quando não há dano */
  level?: number | null
  rarity?: string | null
  /** Pílulas extras opcionais (ex.: "Equipado", "Preparada", "Concentração", "×3") */
  badges?: ReactNode
  /** Ação principal ao clicar no título/corpo do card (ex.: abrir detalhes no Compêndio) */
  onCardClick?: () => void
  /** Callback disparado quando o usuário rola o dado clicando no selo de Dano */
  onRollDamage?: (outcome: CardRollOutcome) => void
  /** Rodapé opcional com botões de ação (Ver, Editar, Equipar, Lançar, etc.) */
  footer?: ReactNode
  /** Versão mais enxuta para painéis laterais como a Mesa ao Vivo */
  compact?: boolean
  /** Destaca o card como selecionado sem alterar dimensões do layout */
  selected?: boolean
  /** Conteúdo extra opcional exibido no modal rápido de informações */
  details?: ReactNode
}

export function ItemMagiaCard({
  name,
  damage,
  badgeLabel,
  description,
  illustration,
  pixelIcon: customPixelIcon,
  kind = 'ITEM',
  subtitle,
  level,
  rarity,
  badges,
  onCardClick,
  onRollDamage,
  footer,
  compact = false,
  selected = false,
  details,
}: ItemMagiaCardProps) {
  const [lastRoll, setLastRoll] = useState<CardRollOutcome | null>(null)
  const [infoOpen, setInfoOpen] = useState(false)

  useEffect(() => {
    if (!infoOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setInfoOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [infoOpen])

  const iconKey = inferRpgIllustration({
    illustration,
    name,
    kind,
    typeOrSchool: subtitle,
    description,
  })
  const art = RPG_ILLUSTRATIONS[iconKey]
  const pixelIcon = customPixelIcon ?? RPG_PIXEL_ICONS[iconKey]

  const resolvedBadge = inferFallbackBadge({
    name,
    damage,
    description,
    kind,
    level,
    rarity,
  })
  const displayBadgeValue = damage?.trim() || resolvedBadge.value
  const displayBadgeLabel = badgeLabel ?? resolvedBadge.label
  const rollFormula = resolvedBadge.rollFormula

  function handleBadgeRoll() {
    if (!rollFormula) return
    const outcome = rollCardDiceFormula(rollFormula)
    if (!outcome) return
    setLastRoll(outcome)
    onRollDamage?.(outcome)
  }

  return (
    <article
      data-selected={selected ? 'true' : undefined}
      className={`glass animate-card-in group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border bg-card text-card-foreground shadow-sm transition-all hover:border-primary/50 hover:shadow-md ${
        selected
          ? 'border-primary ring-2 ring-primary/70 bg-primary/5 shadow-md'
          : 'border-border/80'
      } ${compact ? 'p-3 gap-2.5' : 'p-4 gap-3.5'}`}
    >
      {/* TOPO: Nome à esquerda + Selo circular de Dano à direita */}
      <header
        className={`flex items-start justify-between gap-3 ${
          compact ? 'min-h-[4.25rem]' : 'min-h-[6.25rem]'
        }`}
      >
        <div className="min-w-0 flex-1">
          <h3
            className={`line-clamp-2 font-bold leading-snug tracking-tight ${
              compact ? 'text-sm' : 'text-base'
            }`}
          >
            {onCardClick ? (
              <button
                type="button"
                aria-pressed={selected}
                onClick={onCardClick}
                className="cursor-pointer text-left transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline after:absolute after:inset-0 after:content-['']"
              >
                {name}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setInfoOpen(true)}
                className="cursor-pointer text-left transition-colors hover:text-primary focus-visible:outline-none focus-visible:underline after:absolute after:inset-0 after:content-['']"
              >
                {name}
              </button>
            )}
          </h3>
          {subtitle && (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">{subtitle}</p>
          )}
          {(badges || selected) && (
            <div className="mt-1.5 flex flex-wrap items-center gap-1">
              {selected && (
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2 py-0.5 text-[10px] font-semibold text-primary">
                  <Check className="size-3" aria-hidden="true" />
                  Selecionada
                </span>
              )}
              {badges}
            </div>
          )}
        </div>

        <div className="relative z-10 flex shrink-0 flex-col items-center">
          {rollFormula ? (
            <button
              type="button"
              onClick={handleBadgeRoll}
              aria-label={`Rolar ${displayBadgeLabel.toLowerCase()} ${displayBadgeValue} de ${name}`}
              className="flex min-h-11 min-w-11 flex-col items-center justify-center rounded-full border-2 border-primary/40 bg-primary/10 px-2.5 py-1 text-xs font-extrabold text-primary shadow-xs transition-transform hover:scale-105 hover:border-primary hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-95"
            >
              <span className="flex items-center gap-1 tabular-nums">
                <Dices className="size-3 shrink-0" aria-hidden="true" />
                {displayBadgeValue}
              </span>
            </button>
          ) : (
            <div
              className={`flex min-h-10 min-w-10 items-center justify-center rounded-full border px-2.5 py-1 text-center text-[11px] font-bold ${
                displayBadgeLabel === 'Raridade'
                  ? getRarityBadgeClass(rarity ?? displayBadgeValue)
                  : 'border-border bg-muted/60 text-foreground'
              }`}
            >
              <span className="max-w-16 truncate">{displayBadgeValue}</span>
            </div>
          )}
          <span className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            {displayBadgeLabel}
          </span>
        </div>
      </header>

      {/* CENTRO: Ilustração de RPG em destaque */}
      <div
        className={`relative flex shrink-0 flex-col items-center justify-center rounded-xl border border-border/50 bg-gradient-to-b ${art.glowClass} ${
          compact ? 'h-24 px-3' : 'h-32 px-4'
        }`}
      >
        <div className={`${art.accentClass} transition-transform duration-200 group-hover:scale-105`}>
          {pixelIcon ? (
            <img
              src={pixelIcon}
              alt=""
              aria-hidden="true"
              className={`${compact ? 'h-16 w-16' : 'h-24 w-24'} object-contain`}
              style={{ imageRendering: 'pixelated' }}
            />
          ) : (
            art.render(compact ? 'h-16 w-16' : 'h-24 w-24')
          )}
        </div>

        {lastRoll && (
          <div
            role="status"
            aria-live="polite"
            className="relative z-10 mt-2 inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-background/95 px-2.5 py-0.5 text-xs font-semibold text-primary shadow-xs"
          >
            <Dices className="size-3.5" aria-hidden="true" />
            <span>
              {displayBadgeLabel}: <strong>{lastRoll.total}</strong>
            </span>
            <span className="text-[10px] text-muted-foreground">
              ([{lastRoll.rolls.join(', ')}]
              {lastRoll.bonus !== 0 ? (lastRoll.bonus > 0 ? `+${lastRoll.bonus}` : lastRoll.bonus) : ''})
            </span>
          </div>
        )}
      </div>

      {/* BASE: Descrição */}
      <div className="flex flex-1 flex-col gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            Descrição
          </span>
          <button
            type="button"
            aria-label={`Ver informações de ${name}`}
            onClick={(e) => {
              e.stopPropagation()
              setInfoOpen(true)
            }}
            className="relative z-10 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary focus-visible:outline-2 focus-visible:outline-primary"
          >
            <Info className="size-3" aria-hidden="true" />
            Info
          </button>
        </div>
        <p className={`text-muted-foreground ${compact ? 'line-clamp-2 text-xs' : 'line-clamp-3 text-sm'}`}>
          {description?.trim() ? description.trim() : 'Sem descrição cadastrada.'}
        </p>
      </div>

      {footer && (
        <footer className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
          {footer}
        </footer>
      )}

      {infoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Detalhes de ${name}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs"
          onClick={() => setInfoOpen(false)}
        >
          <div
            className="glass animate-card-in relative flex max-h-[85vh] w-full max-w-md flex-col gap-3.5 overflow-y-auto rounded-2xl border border-primary/30 bg-card p-5 text-card-foreground shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-border/60 bg-gradient-to-b ${art.glowClass} ${art.accentClass}`}
                >
                  {pixelIcon ? (
                    <img
                      src={pixelIcon}
                      alt=""
                      aria-hidden="true"
                      className="h-9 w-9 object-contain"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  ) : (
                    art.render('h-8 w-8')
                  )}
                </div>
                <div>
                  <h4 className="text-base font-bold leading-snug">{name}</h4>
                  {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
                </div>
              </div>
              <button
                type="button"
                aria-label={`Fechar detalhes de ${name}`}
                onClick={() => setInfoOpen(false)}
                className="rounded-lg p-1 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-full border border-primary/40 bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                {displayBadgeLabel}: {displayBadgeValue}
              </span>
              {badges}
            </div>

            <div className="rounded-xl border border-border/60 bg-background/60 p-3 text-sm leading-relaxed text-foreground">
              {description?.trim() ? description.trim() : 'Sem descrição cadastrada.'}
            </div>

            {details && <div className="text-xs text-muted-foreground">{details}</div>}

            <div className="flex items-center justify-end gap-2 border-t border-border/60 pt-3">
              {rollFormula && (
                <button
                  type="button"
                  onClick={handleBadgeRoll}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-primary/40 bg-primary/10 px-3 py-1.5 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
                >
                  <Dices className="size-3.5" aria-hidden="true" />
                  Rolar {displayBadgeValue}
                </button>
              )}
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="rounded-lg border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </article>
  )
}
