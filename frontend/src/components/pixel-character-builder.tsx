import { useEffect, useRef, useState } from 'react'
import { Check, Copy, Dices, Download, RotateCcw, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  ARMOR_OPTIONS,
  BACKGROUND_OPTIONS,
  DEFAULT_CHARACTER_BUILD,
  HAIR_OPTIONS,
  HAIR_SWATCHES,
  HAT_OPTIONS,
  SKIN_SWATCHES,
  WEAPON_OPTIONS,
  type CharacterBuild,
  type LayerCategory,
  type SpriteOption,
} from '@/data/pixel-creator-assets'

const NATIVE_SIZE = 128
const EXPORT_SIZE = 512
const STORAGE_KEY = 'fichar_pixel_creator_preset_v1'

const CATEGORY_TABS: { id: LayerCategory; label: string }[] = [
  { id: 'hair', label: 'Cabelo' },
  { id: 'armor', label: 'Roupa' },
  { id: 'hat', label: 'Chapéu' },
  { id: 'weapon', label: 'Arma' },
  { id: 'skin', label: 'Pele' },
  { id: 'background', label: 'Fundo' },
]

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '')
  const num = Number.parseInt(clean, 16)
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255]
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
}

function tintImageToCanvas(
  img: HTMLImageElement,
  hex: string,
  mode: 'multiply-bright' | 'skin',
): HTMLCanvasElement {
  const off = document.createElement('canvas')
  off.width = NATIVE_SIZE
  off.height = NATIVE_SIZE
  const ctx = off.getContext('2d')
  if (!ctx) return off
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(img, 0, 0, NATIVE_SIZE, NATIVE_SIZE)

  const [tr, tg, tb] = hexToRgb(hex)
  const imageData = ctx.getImageData(0, 0, NATIVE_SIZE, NATIVE_SIZE)
  const data = imageData.data

  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3]
    if (a === 0) continue
    const r = data[i]
    const g = data[i + 1]
    const b = data[i + 2]

    // Preserve dark pixel outlines
    const lum = (r + g + b) / 3
    if (lum < 75) continue

    if (mode === 'skin') {
      // Base skin is warm off-white (r > b), whereas tunic is cool gray (b >= r)
      if (r - b >= 4 && lum > 150) {
        const factor = lum / 235
        data[i] = Math.min(255, Math.round(tr * factor))
        data[i + 1] = Math.min(255, Math.round(tg * factor))
        data[i + 2] = Math.min(255, Math.round(tb * factor))
      }
    } else {
      // Multiply grayscale/silver hair by target color while keeping highlights
      const factor = lum / 230
      data[i] = Math.min(255, Math.round(tr * factor))
      data[i + 1] = Math.min(255, Math.round(tg * factor))
      data[i + 2] = Math.min(255, Math.round(tb * factor))
    }
  }

  ctx.putImageData(imageData, 0, 0)
  return off
}

function pickRandom<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

interface PixelCharacterBuilderProps {
  value?: CharacterBuild
  onChange?: (build: CharacterBuild) => void
}

export function PixelCharacterBuilder({ value, onChange }: PixelCharacterBuilderProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [activeTab, setActiveTab] = useState<LayerCategory>('hair')
  const [internalBuild, setInternalBuild] = useState<CharacterBuild>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved) return { ...DEFAULT_CHARACTER_BUILD, ...JSON.parse(saved) }
    } catch {
      // Ignore invalid localStorage
    }
    return DEFAULT_CHARACTER_BUILD
  })
  const build = value ?? internalBuild
  const setBuild = (updater: CharacterBuild | ((prev: CharacterBuild) => CharacterBuild)) => {
    const next = typeof updater === 'function' ? updater(build) : updater
    if (!value) setInternalBuild(next)
    onChange?.(next)
  }
  const [copied, setCopied] = useState(false)
  const [savedNotice, setSavedNotice] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function render() {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, NATIVE_SIZE, NATIVE_SIZE)

      const bgOpt = BACKGROUND_OPTIONS.find((o) => o.id === build.background)
      const hairOpt = HAIR_OPTIONS.find((o) => o.id === build.hair)
      const armorOpt = ARMOR_OPTIONS.find((o) => o.id === build.armor)
      const hatOpt = HAT_OPTIONS.find((o) => o.id === build.hat)
      const weaponOpt = WEAPON_OPTIONS.find((o) => o.id === build.weapon)

      try {
        if (bgOpt?.src) {
          const bgImg = await loadImage(bgOpt.src)
          if (cancelled) return
          ctx.drawImage(bgImg, 0, 0, NATIVE_SIZE, NATIVE_SIZE)
        }

        const baseImg = await loadImage('/pixel-creator/base_body.png')
        if (cancelled) return
        ctx.drawImage(tintImageToCanvas(baseImg, build.skinColor, 'skin'), 0, 0)

        if (armorOpt?.src) {
          const armorImg = await loadImage(armorOpt.src)
          if (cancelled) return
          ctx.drawImage(armorImg, 0, 0, NATIVE_SIZE, NATIVE_SIZE)
        }

        if (hairOpt?.src) {
          const hairImg = await loadImage(hairOpt.src)
          if (cancelled) return
          ctx.drawImage(tintImageToCanvas(hairImg, build.hairColor, 'multiply-bright'), 0, 0)
        }

        if (hatOpt?.src) {
          const hatImg = await loadImage(hatOpt.src)
          if (cancelled) return
          ctx.drawImage(hatImg, 0, 0, NATIVE_SIZE, NATIVE_SIZE)
        }

        if (weaponOpt?.src) {
          const weaponImg = await loadImage(weaponOpt.src)
          if (cancelled) return
          ctx.drawImage(weaponImg, 0, 0, NATIVE_SIZE, NATIVE_SIZE)
        }
      } catch {
        // Keep partial canvas if an asset fails to load
      }
    }

    render()
    return () => {
      cancelled = true
    }
  }, [build])

  function handleRandomize() {
    setBuild({
      background: pickRandom(BACKGROUND_OPTIONS).id,
      skinColor: pickRandom(SKIN_SWATCHES).hex,
      hair: pickRandom(HAIR_OPTIONS).id,
      hairColor: pickRandom(HAIR_SWATCHES).hex,
      armor: pickRandom(ARMOR_OPTIONS).id,
      hat: pickRandom(HAT_OPTIONS).id,
      weapon: pickRandom(WEAPON_OPTIONS).id,
    })
  }

  function handleReset() {
    setBuild(DEFAULT_CHARACTER_BUILD)
  }

  function handleSavePreset() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(build))
    setSavedNotice(true)
    setTimeout(() => setSavedNotice(false), 1800)
  }

  async function handleCopyJson() {
    await navigator.clipboard.writeText(JSON.stringify(build, null, 2))
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  function handleExportPng() {
    const srcCanvas = canvasRef.current
    if (!srcCanvas) return
    const out = document.createElement('canvas')
    out.width = EXPORT_SIZE
    out.height = EXPORT_SIZE
    const outCtx = out.getContext('2d')
    if (!outCtx) return
    outCtx.imageSmoothingEnabled = false
    outCtx.drawImage(srcCanvas, 0, 0, EXPORT_SIZE, EXPORT_SIZE)

    const link = document.createElement('a')
    link.download = 'personagem-pixel-fichar.png'
    link.href = out.toDataURL('image/png')
    link.click()
  }

  const renderSpriteGrid = (
    options: SpriteOption[],
    selectedId: string,
    onSelect: (id: string) => void,
  ) => (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {options.map((opt) => {
        const active = opt.id === selectedId
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelect(opt.id)}
            className={`group flex flex-col items-center gap-2 rounded-xl border p-3 text-center transition-all ${
              active
                ? 'border-primary bg-primary/10 ring-2 ring-primary/30'
                : 'border-border/70 bg-background/60 hover:border-primary/40 hover:bg-accent/50'
            }`}
          >
            <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-lg border border-border/50 bg-[repeating-conic-gradient(#80808018_0%_25%,transparent_0%_50%)] bg-[length:12px_12px]">
              {opt.src ? (
                <img
                  src={opt.src}
                  alt={opt.label}
                  className="h-full w-full object-contain"
                  style={{ imageRendering: 'pixelated' }}
                />
              ) : (
                <span className="text-xs font-medium text-muted-foreground">Nenhum</span>
              )}
            </div>
            <span className="text-xs font-medium">{opt.label}</span>
            {opt.subtitle && (
              <span className="text-[10px] leading-tight text-muted-foreground">{opt.subtitle}</span>
            )}
          </button>
        )
      })}
    </div>
  )

  return (
    <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
      {/* Preview stage */}
      <div className="glass flex flex-col items-center gap-3 rounded-2xl border p-4 sm:gap-4 sm:p-5 lg:sticky lg:top-20 lg:col-span-5 lg:self-start">
        <div className="relative flex aspect-square w-full max-w-[220px] items-center justify-center overflow-hidden rounded-xl border-2 border-border/80 bg-[repeating-conic-gradient(#8080801a_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] shadow-inner sm:max-w-[340px]">
          <canvas
            ref={canvasRef}
            width={NATIVE_SIZE}
            height={NATIVE_SIZE}
            className="h-full w-full"
            style={{ imageRendering: 'pixelated' }}
          />
        </div>

        <div className="flex w-full max-w-[280px] flex-wrap gap-2 sm:max-w-[340px]">
          <Button type="button" variant="outline" size="sm" onClick={handleRandomize} className="flex-1">
            <Dices className="mr-1.5 h-4 w-4" />
            Aleatório
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="mr-1.5 h-4 w-4" />
            Resetar
          </Button>
        </div>

        <div className="flex w-full max-w-[280px] flex-wrap gap-2 sm:max-w-[340px]">
          <Button type="button" size="sm" onClick={handleExportPng} className="flex-1">
            <Download className="mr-1.5 h-4 w-4" />
            Exportar PNG
          </Button>
          <Button type="button" variant="secondary" size="sm" onClick={handleSavePreset}>
            {savedNotice ? <Check className="mr-1.5 h-4 w-4" /> : <Save className="mr-1.5 h-4 w-4" />}
            {savedNotice ? 'Salvo!' : 'Salvar'}
          </Button>
          <Button type="button" variant="ghost" size="sm" onClick={handleCopyJson} title="Copiar JSON do preset">
            {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Category & Item Picker */}
      <div className="glass flex flex-col gap-4 rounded-2xl border p-4 sm:gap-5 sm:p-5 lg:col-span-7">
        <div className="flex flex-wrap gap-1.5 border-b pb-3 sm:gap-2">
          {CATEGORY_TABS.map((tab) => {
            const active = tab.id === activeTab
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  active
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-secondary/60 text-secondary-foreground hover:bg-secondary'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>

        {activeTab === 'hair' && (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Cor do Cabelo
              </p>
              <div className="flex flex-wrap gap-2">
                {HAIR_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.id}
                    type="button"
                    title={swatch.label}
                    onClick={() => setBuild((prev) => ({ ...prev, hairColor: swatch.hex }))}
                    className={`h-8 w-8 rounded-full border-2 transition-transform hover:scale-110 ${
                      build.hairColor === swatch.hex
                        ? 'border-foreground ring-2 ring-primary/40'
                        : 'border-white/50'
                    }`}
                    style={{ backgroundColor: swatch.hex }}
                  />
                ))}
              </div>
            </div>
            {renderSpriteGrid(HAIR_OPTIONS, build.hair, (id) =>
              setBuild((prev) => ({ ...prev, hair: id })),
            )}
          </div>
        )}

        {activeTab === 'armor' &&
          renderSpriteGrid(ARMOR_OPTIONS, build.armor, (id) =>
            setBuild((prev) => ({ ...prev, armor: id })),
          )}

        {activeTab === 'hat' &&
          renderSpriteGrid(HAT_OPTIONS, build.hat, (id) =>
            setBuild((prev) => ({ ...prev, hat: id })),
          )}

        {activeTab === 'weapon' &&
          renderSpriteGrid(WEAPON_OPTIONS, build.weapon, (id) =>
            setBuild((prev) => ({ ...prev, weapon: id })),
          )}

        {activeTab === 'skin' && (
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Tom de Pele / Linhagem
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {SKIN_SWATCHES.map((swatch) => {
                const active = build.skinColor === swatch.hex
                return (
                  <button
                    key={swatch.id}
                    type="button"
                    onClick={() => setBuild((prev) => ({ ...prev, skinColor: swatch.hex }))}
                    className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-primary bg-primary/10 ring-2 ring-primary/30'
                        : 'border-border/70 bg-background/60 hover:border-primary/40'
                    }`}
                  >
                    <span
                      className="h-7 w-7 shrink-0 rounded-full border border-black/20 shadow-sm"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span className="text-xs font-medium">{swatch.label}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {activeTab === 'background' &&
          renderSpriteGrid(BACKGROUND_OPTIONS, build.background, (id) =>
            setBuild((prev) => ({ ...prev, background: id })),
          )}
      </div>
    </div>
  )
}
