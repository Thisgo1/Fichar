import { useEffect, useMemo, useState } from 'react'
import { Check, Layers, Sparkles, Wand2 } from 'lucide-react'
import { ItemMagiaCard } from '@/components/item-magia-card'
import { Button } from '@/components/ui/button'
import { CLASSES_DETALHES } from '@/data/classes-5e-detalhes'
import { ITENS_PRESETS, MAGIAS_PRESETS } from '@/data/compendio-5e'
import { MAGIAS_DETALHES } from '@/data/compendio-5e-detalhes'
import { KITS_INICIAIS_CLASSE } from '@/data/kits-iniciais-5e'
import { RPG_ILLUSTRATIONS, RPG_PIXEL_ICONS } from '@/data/rpg-card-illustrations'
import { SUBCLASSES_DETALHES } from '@/data/subclasses-5e-detalhes'

export interface ClassDeckPreset {
  label: string
  name: string
  values: Record<string, string>
}

interface ClassMiniDeckProps {
  presets: ClassDeckPreset[]
  selectedClass: string
  onSelectClass: (className: string, resolvedPreset: ClassDeckPreset) => void
  onSelectKit?: (className: string, items: string[]) => void
  onApplyDeck: (preset: ClassDeckPreset, mode: 'full' | 'class-kit') => void
  appliedFeedback?: string | null
  disabled?: boolean
}

const ITEM_PRESET_MAP = new Map(ITENS_PRESETS.map((it) => [it.nome.toLowerCase(), it]))
const SPELL_PRESET_MAP = new Map(MAGIAS_PRESETS.map((mg) => [mg.nome.toLowerCase(), mg]))

function splitCommaList(raw?: string): string[] {
  if (!raw?.trim()) return []
  return raw
    .split(/[,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

/**
 * Interactive Mini Deck builder for D&D character creation.
 * Lets the player pick a class visually, inspect its bundled cards
 * (class, suggested subclass, starting gear, and spells), and assign
 * the entire kit to the sheet at once.
 */
export function ClassMiniDeck({
  presets,
  selectedClass,
  onSelectClass,
  onSelectKit,
  onApplyDeck,
  appliedFeedback,
  disabled = false,
}: ClassMiniDeckProps) {
  const [selectedKitByClass, setSelectedKitByClass] = useState<Record<string, 'A' | 'B' | 'C'>>({})
  const [lastAppliedMode, setLastAppliedMode] = useState<'full' | 'class-kit' | null>(null)

  useEffect(() => {
    if (!lastAppliedMode) return
    const timer = window.setTimeout(() => setLastAppliedMode(null), 2500)
    return () => window.clearTimeout(timer)
  }, [lastAppliedMode])

  const activePreset = useMemo(() => {
    if (presets.length === 0) return null
    return (
      presets.find((p) => (p.values.class || p.label) === selectedClass) ?? presets[0]
    )
  }, [presets, selectedClass])

  if (!activePreset) return null

  const className = activePreset.values.class || activePreset.label
  const classDetails = CLASSES_DETALHES[className]
  const subclassName = activePreset.values.subclass
  const subclassDetails = subclassName ? SUBCLASSES_DETALHES[subclassName] : undefined
  const classKits = KITS_INICIAIS_CLASSE[className] ?? []
  const selectedKitId = selectedKitByClass[className] ?? classKits[0]?.id
  const activeKit = classKits.find((k) => k.id === selectedKitId)
  const equipmentItems = activeKit ? activeKit.items : splitCommaList(activePreset.values.equipment)
  const resolvedPreset: ClassDeckPreset = activeKit
    ? {
        ...activePreset,
        values: {
          ...activePreset.values,
          equipment: activeKit.items.join(', '),
        },
      }
    : activePreset
  const spellItems = splitCommaList(activePreset.values.spells)
  const speciesLabel = activePreset.values.species || activePreset.values.race

  return (
    <div className="flex flex-col gap-3.5" data-testid="class-mini-deck">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Layers className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          <span>Escolha uma classe para visualizar o Mini Deck e atribuir tudo junto na ficha:</span>
        </div>
        {appliedFeedback && (
          <span
            role="status"
            aria-live="polite"
            className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
          >
            <Check className="h-3.5 w-3.5" aria-hidden="true" />
            {appliedFeedback}
          </span>
        )}
      </div>

      {/* Seletor visual das classes (mini cartas do deck) */}
      <div
        className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-7"
        role="group"
        aria-label="Selecionar classe do Mini Deck"
      >
        {presets.map((preset) => {
          const clsKey = preset.values.class || preset.label
          const det = CLASSES_DETALHES[clsKey]
          const isActive = clsKey === className
          const artKey = det?.ilustracao ?? 'espada'
          const art = RPG_ILLUSTRATIONS[artKey]
          const pixelIcon = RPG_PIXEL_ICONS[artKey]
          const presetKits = KITS_INICIAIS_CLASSE[clsKey] ?? []
          const presetKitId = selectedKitByClass[clsKey] ?? presetKits[0]?.id
          const presetKit = presetKits.find((k) => k.id === presetKitId)
          const presetWithKit: ClassDeckPreset = presetKit
            ? {
                ...preset,
                values: {
                  ...preset.values,
                  equipment: presetKit.items.join(', '),
                },
              }
            : preset

          return (
            <button
              key={preset.label}
              type="button"
              disabled={disabled}
              aria-pressed={isActive}
              onClick={() => onSelectClass(clsKey, presetWithKit)}
              className={`group relative flex flex-col items-center gap-1 rounded-xl border p-2 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
                isActive
                  ? 'border-primary bg-primary/10 ring-2 ring-primary/60 shadow-sm'
                  : 'border-border/70 bg-background/60 hover:border-primary/40 hover:bg-background/90'
              }`}
            >
              {isActive && (
                <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Check className="h-2.5 w-2.5" aria-hidden="true" />
                </span>
              )}
              <div className={`flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-b ${art.glowClass} ${art.accentClass}`}>
                {pixelIcon ? (
                  <img
                    src={pixelIcon}
                    alt=""
                    aria-hidden="true"
                    className="h-7 w-7 object-contain transition-transform group-hover:scale-110"
                    style={{ imageRendering: 'pixelated' }}
                  />
                ) : (
                  art.render('h-6 w-6')
                )}
              </div>
              <span className="w-full truncate text-xs font-semibold text-foreground">
                {preset.label}
              </span>
              {det && (
                <span className="text-[10px] font-medium text-muted-foreground">
                  {det.dadoVida}
                </span>
              )}
            </button>
          )
        })}
      </div>

      {/* Pré-visualização do Mini Deck da classe selecionada */}
      <div className="rounded-2xl border border-primary/25 bg-background/50 p-3.5 shadow-xs">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="flex items-center gap-1.5 text-sm font-bold text-foreground">
              <Sparkles className="h-4 w-4 text-primary" aria-hidden="true" />
              Mini Deck · {className}
            </h4>
            <p className="text-xs text-muted-foreground">
              {speciesLabel} · {activePreset.values.background} · {activePreset.values.originFeat} · PV{' '}
              {activePreset.values.hitPointsMax} · CA {activePreset.values.armorClass}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {appliedFeedback && (
              <span
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                {appliedFeedback}
              </span>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled}
              className={
                lastAppliedMode === 'class-kit'
                  ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  : undefined
              }
              onClick={() => {
                setLastAppliedMode('class-kit')
                onApplyDeck(resolvedPreset, 'class-kit')
              }}
            >
              {lastAppliedMode === 'class-kit' ? (
                <>
                  <Check className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  Kit atribuído!
                </>
              ) : (
                'Atribuir só kit da classe'
              )}
            </Button>
            <Button
              type="button"
              size="sm"
              variant="default"
              disabled={disabled}
              className={
                lastAppliedMode === 'full'
                  ? 'bg-emerald-600 text-white hover:bg-emerald-600'
                  : undefined
              }
              onClick={() => {
                setLastAppliedMode('full')
                onApplyDeck(resolvedPreset, 'full')
              }}
            >
              {lastAppliedMode === 'full' ? (
                <>
                  <Check className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  Mini Deck atribuído!
                </>
              ) : (
                <>
                  <Wand2 className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                  Atribuir Mini Deck completo
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Atributos resumidos do deck */}
        <div className="mb-3 flex flex-wrap gap-1.5 text-[11px]">
          {[
            ['FOR', activePreset.values.strength],
            ['DES', activePreset.values.dexterity],
            ['CON', activePreset.values.constitution],
            ['INT', activePreset.values.intelligence],
            ['SAB', activePreset.values.wisdom],
            ['CAR', activePreset.values.charisma],
          ].map(([abbr, val]) => (
            <span
              key={abbr}
              className="rounded-md border border-border/70 bg-background/80 px-2 py-0.5 font-medium text-foreground"
            >
              <span className="text-muted-foreground">{abbr}</span> {val}
            </span>
          ))}
        </div>

        {/* Opções de kit inicial do livro (Opção A / B / Ouro) */}
        {classKits.length > 0 && (
          <div className="mb-3 flex flex-col gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              Kit de Equipamento Inicial (Livro)
            </span>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-3" role="group" aria-label="Escolher kit inicial do livro">
              {classKits.map((kit) => {
                const isKitActive = kit.id === selectedKitId
                return (
                  <button
                    key={kit.id}
                    type="button"
                    disabled={disabled}
                    aria-pressed={isKitActive}
                    onClick={() => {
                      setSelectedKitByClass((prev) => ({ ...prev, [className]: kit.id }))
                      onSelectKit?.(className, kit.items)
                    }}
                    className={`flex flex-col items-start rounded-lg border px-2.5 py-1.5 text-left transition-colors ${
                      isKitActive
                        ? 'border-primary bg-primary/10 ring-1 ring-primary/60'
                        : 'border-border/70 bg-background/60 hover:border-primary/40'
                    }`}
                  >
                    <span className="text-xs font-semibold text-foreground">{kit.label}</span>
                    <span className="text-[11px] text-muted-foreground">{kit.subtitle}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Cartas agrupadas do Mini Deck */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {classDetails && (
            <ItemMagiaCard
              compact
              selected
              kind="ITEM"
              name={classDetails.nome}
              illustration={classDetails.ilustracao}
              damage={classDetails.dadoVida}
              badgeLabel="Dado Vida"
              subtitle={`Classe · ${classDetails.atributoPrincipal}`}
              description={classDetails.resumo}
              badges={
                <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-secondary-foreground">
                  {classDetails.salvaguardas}
                </span>
              }
            />
          )}

          {subclassName && (
            <ItemMagiaCard
              compact
              kind="MAGIA"
              name={subclassName}
              illustration={classDetails?.ilustracao ?? 'arcano'}
              damage={subclassDetails ? `Nv ${subclassDetails.nivelDesbloqueio}` : 'Nv 3'}
              badgeLabel="Subclasse"
              subtitle={subclassDetails ? `${className} · ${subclassDetails.papel}` : className}
              description={subclassDetails?.resumo ?? 'Subclasse inicial sugerida para este deck.'}
            />
          )}

          {equipmentItems.map((item, idx) => {
            const preset = ITEM_PRESET_MAP.get(item.toLowerCase())
            return (
              <ItemMagiaCard
                key={`deck-item-${item}-${idx}`}
                compact
                kind="ITEM"
                name={item}
                rarity={preset?.raridade ?? null}
                subtitle={
                  preset
                    ? [preset.tipo, preset.raridade].filter(Boolean).join(' · ')
                    : 'Equipamento inicial'
                }
                description={preset?.detalhes ?? 'Equipamento inicial do Mini Deck.'}
              />
            )
          })}

          {spellItems.map((spell, idx) => {
            const meta = SPELL_PRESET_MAP.get(spell.toLowerCase())
            const det = MAGIAS_DETALHES[spell]
            return (
              <ItemMagiaCard
                key={`deck-spell-${spell}-${idx}`}
                compact
                kind="MAGIA"
                name={spell}
                level={meta?.nivel ?? null}
                damage={det?.danoOuCura ?? null}
                subtitle={
                  meta
                    ? `${meta.nivel === 0 ? 'Truque' : `${meta.nivel}º Círculo`} · ${meta.escola}`
                    : 'Magia inicial'
                }
                description={det?.descricao ?? 'Magia inicial do Mini Deck.'}
              />
            )
          })}
        </div>
      </div>
    </div>
  )
}
