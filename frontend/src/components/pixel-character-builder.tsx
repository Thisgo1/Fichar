import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, Copy, Dices, Download, RotateCcw, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  ARMOR_OPTIONS,
  BACK_OPTIONS,
  BACKGROUND_OPTIONS,
  BODY_SHAPE_OPTIONS,
  DEFAULT_CHARACTER_BUILD,
  FACE_ACCESSORY_OPTIONS,
  FACIAL_HAIR_OPTIONS,
  filterOptionsBySystem,
  HAIR_OPTIONS,
  HAIR_SWATCHES,
  HAT_OPTIONS,
  SKIN_SWATCHES,
  SPECIES_OPTIONS,
  WEAPON_OPTIONS,
  type BodyShapeId,
  type CharacterBuild,
  type LayerCategory,
  type RpgSystemFilter,
  type SpeciesOption,
  type SpriteOption,
} from '@/data/pixel-creator-assets'

const NATIVE_SIZE = 128
const EXPORT_SIZE = 512
const STORAGE_KEY = 'fichar_pixel_creator_preset_v1'

const CATEGORY_TABS: { id: LayerCategory; label: string }[] = [
  { id: 'species', label: 'Espécie / Corpo' },
  { id: 'hair', label: 'Cabelo' },
  { id: 'face', label: 'Rosto' },
  { id: 'armor', label: 'Roupa' },
  { id: 'hat', label: 'Chapéu' },
  { id: 'back', label: 'Capa' },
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
  hairMask: 'none' | 'top' | 'full' = 'none',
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

  for (let y = 0; y < NATIVE_SIZE; y++) {
    for (let x = 0; x < NATIVE_SIZE; x++) {
      const i = (y * NATIVE_SIZE + x) * 4
      const a = data[i + 3]
      if (a === 0) continue

      if (mode === 'multiply-bright') {
        if (hairMask === 'top' && y < 38) {
          data[i + 3] = 0
          continue
        }
        if (hairMask === 'full' && y < 56) {
          data[i + 3] = 0
          continue
        }
      }

      const r = data[i]
      const g = data[i + 1]
      const b = data[i + 2]

      // Preserve dark pixel outlines
      const lum = (r + g + b) / 3
      if (lum < 75) continue

      if (mode === 'skin') {
        // Base skin (and skin shadows) is warm off-white with low-to-medium saturation
        // (r - b between 4 and 28), whereas tunic/steel has b >= r and wood/gold has r - b > 28.
        if (r - b >= 4 && r - b <= 28 && lum > 118) {
          const factor = lum / 235
          data[i] = Math.min(255, Math.round(tr * factor))
          data[i + 1] = Math.min(255, Math.round(tg * factor))
          data[i + 2] = Math.min(255, Math.round(tb * factor))
        }
      } else {
        const factor = lum / 230
        data[i] = Math.min(255, Math.round(tr * factor))
        data[i + 1] = Math.min(255, Math.round(tg * factor))
        data[i + 2] = Math.min(255, Math.round(tb * factor))
      }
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
  system?: RpgSystemFilter
}

export function PixelCharacterBuilder({
  value,
  onChange,
  system: lockedSystem,
}: PixelCharacterBuilderProps = {}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [activeTab, setActiveTab] = useState<LayerCategory>('hair')
  const [selectedSystem, setSelectedSystem] = useState<RpgSystemFilter>(lockedSystem ?? 'dnd')
  const activeSystem = lockedSystem ?? selectedSystem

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

  const bgOptions = useMemo(() => filterOptionsBySystem(BACKGROUND_OPTIONS, activeSystem), [activeSystem])
  const speciesOptions = useMemo(
    () => filterOptionsBySystem(SPECIES_OPTIONS, activeSystem) as SpeciesOption[],
    [activeSystem],
  )
  const hairOptions = useMemo(() => filterOptionsBySystem(HAIR_OPTIONS, activeSystem), [activeSystem])
  const faceAccOptions = useMemo(
    () => filterOptionsBySystem(FACE_ACCESSORY_OPTIONS, activeSystem),
    [activeSystem],
  )
  const facialHairOptions = useMemo(
    () => filterOptionsBySystem(FACIAL_HAIR_OPTIONS, activeSystem),
    [activeSystem],
  )
  const armorOptions = useMemo(() => filterOptionsBySystem(ARMOR_OPTIONS, activeSystem), [activeSystem])
  const hatOptions = useMemo(() => filterOptionsBySystem(HAT_OPTIONS, activeSystem), [activeSystem])
  const backOptions = useMemo(() => filterOptionsBySystem(BACK_OPTIONS, activeSystem), [activeSystem])
  const weaponOptions = useMemo(() => filterOptionsBySystem(WEAPON_OPTIONS, activeSystem), [activeSystem])

  function handleSystemChange(nextSystem: RpgSystemFilter) {
    setSelectedSystem(nextSystem)
    if (nextSystem === 'all') return
    const nextBgs = filterOptionsBySystem(BACKGROUND_OPTIONS, nextSystem)
    const nextSpecies = filterOptionsBySystem(SPECIES_OPTIONS, nextSystem)
    const nextFaceAcc = filterOptionsBySystem(FACE_ACCESSORY_OPTIONS, nextSystem)
    const nextArmors = filterOptionsBySystem(ARMOR_OPTIONS, nextSystem)
    const nextHats = filterOptionsBySystem(HAT_OPTIONS, nextSystem)
    const nextBacks = filterOptionsBySystem(BACK_OPTIONS, nextSystem)
    const nextWeapons = filterOptionsBySystem(WEAPON_OPTIONS, nextSystem)
    setBuild((prev) => ({
      ...prev,
      background: nextBgs.some((o) => o.id === prev.background) ? prev.background : (nextBgs[1]?.id ?? nextBgs[0].id),
      species: nextSpecies.some((o) => o.id === prev.species) ? prev.species : nextSpecies[0].id,
      faceAccessory: nextFaceAcc.some((o) => o.id === prev.faceAccessory) ? prev.faceAccessory : nextFaceAcc[0].id,
      armor: nextArmors.some((o) => o.id === prev.armor) ? prev.armor : nextArmors[0].id,
      hat: nextHats.some((o) => o.id === prev.hat) ? prev.hat : nextHats[0].id,
      back: nextBacks.some((o) => o.id === prev.back) ? prev.back : nextBacks[0].id,
      weapon: nextWeapons.some((o) => o.id === prev.weapon) ? prev.weapon : nextWeapons[0].id,
    }))
  }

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
      const speciesOpt = SPECIES_OPTIONS.find((o) => o.id === build.species)
      const shapeOpt = BODY_SHAPE_OPTIONS.find((o) => o.id === build.bodyShape) ?? BODY_SHAPE_OPTIONS[0]
      const hairOpt = HAIR_OPTIONS.find((o) => o.id === build.hair)
      const faceAccOpt = FACE_ACCESSORY_OPTIONS.find((o) => o.id === build.faceAccessory)
      const facialHairOpt = FACIAL_HAIR_OPTIONS.find((o) => o.id === build.facialHair)
      const armorOpt = ARMOR_OPTIONS.find((o) => o.id === build.armor)
      const hatOpt = HAT_OPTIONS.find((o) => o.id === build.hat)
      const backOpt = BACK_OPTIONS.find((o) => o.id === build.back)
      const weaponOpt = WEAPON_OPTIONS.find((o) => o.id === build.weapon)

      try {
        if (bgOpt?.src) {
          const bgImg = await loadImage(bgOpt.src)
          if (cancelled) return
          ctx.drawImage(bgImg, 0, 0, NATIVE_SIZE, NATIVE_SIZE)
        }

        // Composite character layers onto an offscreen canvas so we can cleanly clear the
        // straight-down right arm when holding bent-arm weapons without erasing the background.
        const charCanvas = document.createElement('canvas')
        charCanvas.width = NATIVE_SIZE
        charCanvas.height = NATIVE_SIZE
        const charCtx = charCanvas.getContext('2d')
        if (!charCtx) return
        charCtx.imageSmoothingEnabled = false

        if (backOpt?.src) {
          const backImg = await loadImage(backOpt.src)
          if (cancelled) return
          charCtx.drawImage(backImg, 0, 0, NATIVE_SIZE, NATIVE_SIZE)
        }

        const baseImg = await loadImage('/pixel-creator/base_body.png')
        if (cancelled) return
        charCtx.drawImage(tintImageToCanvas(baseImg, build.skinColor, 'skin'), 0, 0)

        if (armorOpt?.src) {
          const armorImg = await loadImage(armorOpt.src)
          if (cancelled) return
          charCtx.drawImage(armorImg, 0, 0, NATIVE_SIZE, NATIVE_SIZE)
        }

        if (weaponOpt?.hideRightArm) {
          // Clear only the lower forearm & hanging hand (y >= 74) so shoulder/bicep stay attached
          charCtx.clearRect(0, 74, 52, 22)
        }

        if (hairOpt?.src) {
          const hairImg = await loadImage(hairOpt.src)
          if (cancelled) return
          charCtx.drawImage(
            tintImageToCanvas(hairImg, build.hairColor, 'multiply-bright', hatOpt?.hairMask ?? 'none'),
            0,
            0,
          )
        }

        if (hatOpt?.src) {
          const hatImg = await loadImage(hatOpt.src)
          if (cancelled) return
          charCtx.drawImage(hatImg, 0, 0, NATIVE_SIZE, NATIVE_SIZE)
        }

        if (facialHairOpt?.src) {
          const facialImg = await loadImage(facialHairOpt.src)
          if (cancelled) return
          charCtx.drawImage(tintImageToCanvas(facialImg, build.hairColor, 'multiply-bright'), 0, 0)
        }

        if (faceAccOpt?.src) {
          const faceAccImg = await loadImage(faceAccOpt.src)
          if (cancelled) return
          charCtx.drawImage(faceAccImg, 0, 0, NATIVE_SIZE, NATIVE_SIZE)
        }

        if (weaponOpt?.src) {
          const weaponImg = await loadImage(weaponOpt.src)
          if (cancelled) return
          charCtx.drawImage(tintImageToCanvas(weaponImg, build.skinColor, 'skin'), 0, 0)
        }

        if (speciesOpt?.src) {
          const speciesImg = await loadImage(speciesOpt.src)
          if (cancelled) return
          if (speciesOpt.tintMode === 'skin') {
            charCtx.drawImage(tintImageToCanvas(speciesImg, build.skinColor, 'skin'), 0, 0)
          } else if (speciesOpt.tintMode === 'hair') {
            charCtx.drawImage(tintImageToCanvas(speciesImg, build.hairColor, 'multiply-bright'), 0, 0)
          } else {
            charCtx.drawImage(speciesImg, 0, 0, NATIVE_SIZE, NATIVE_SIZE)
          }
        }

        ctx.save()
        ctx.translate(64, 113)
        ctx.scale(shapeOpt.scaleX, shapeOpt.scaleY)
        ctx.translate(-64, -113)
        ctx.drawImage(charCanvas, 0, 0)
        ctx.restore()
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
    const pickedSpecies = pickRandom(speciesOptions)
    setBuild({
      background: pickRandom(bgOptions).id,
      species: pickedSpecies.id,
      bodyShape: pickedSpecies.defaultBodyShape,
      skinColor: pickRandom(SKIN_SWATCHES).hex,
      hair: pickRandom(hairOptions).id,
      hairColor: pickRandom(HAIR_SWATCHES).hex,
      faceAccessory: pickRandom(faceAccOptions).id,
      facialHair: pickRandom(facialHairOptions).id,
      armor: pickRandom(armorOptions).id,
      hat: pickRandom(hatOptions).id,
      back: pickRandom(backOptions).id,
      weapon: pickRandom(weaponOptions).id,
    })
  }

  function handleReset() {
    setBuild({
      ...DEFAULT_CHARACTER_BUILD,
      background: bgOptions[1]?.id ?? bgOptions[0].id,
    })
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
    <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
      {options.map((opt) => {
        const active = opt.id === selectedId
        return (
          <button
            key={opt.id}
            type="button"
            onClick={() => onSelect(opt.id)}
            className={`group flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition-all sm:gap-2 sm:p-3 ${
              active
                ? 'border-primary bg-primary/10 ring-2 ring-primary/30'
                : 'border-border/70 bg-background/60 hover:border-primary/40 hover:bg-accent/50'
            }`}
          >
            <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-lg border border-border/50 bg-[repeating-conic-gradient(#80808018_0%_25%,transparent_0%_50%)] bg-[length:12px_12px] sm:h-20 sm:w-20">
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
            <span className="text-xs font-medium leading-tight">{opt.label}</span>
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
      <div className="glass flex flex-col items-center gap-3 rounded-2xl border p-3.5 sm:gap-4 sm:p-5 lg:sticky lg:top-20 lg:col-span-5 lg:self-start">
        <div className="relative flex aspect-square w-full max-w-[190px] items-center justify-center overflow-hidden rounded-xl border-2 border-border/80 bg-[repeating-conic-gradient(#8080801a_0%_25%,transparent_0%_50%)] bg-[length:16px_16px] shadow-inner sm:max-w-[340px]">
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
      <div className="glass flex flex-col gap-4 rounded-2xl border p-3.5 sm:gap-5 sm:p-5 lg:col-span-7">
        {!lockedSystem && (
          <div className="flex flex-wrap items-center gap-1.5 border-b pb-3">
            <span className="mr-1 text-xs font-semibold text-muted-foreground">Sistema:</span>
            {(
              [
                { id: 'dnd', label: 'D&D 5e / 5.5' },
                { id: 'coc', label: 'Chamado de Cthulhu 7e' },
                { id: 'all', label: 'Todos' },
              ] as const
            ).map((sys) => (
              <button
                key={sys.id}
                type="button"
                onClick={() => handleSystemChange(sys.id)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                  activeSystem === sys.id
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'bg-secondary/70 text-secondary-foreground hover:bg-secondary'
                }`}
              >
                {sys.label}
              </button>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-1.5 border-b pb-3 sm:gap-2">
          {CATEGORY_TABS.map((tab) => {
            const active = tab.id === activeTab
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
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

        {activeTab === 'species' && (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Forma do Corpo
              </p>
              <div className="flex flex-wrap gap-2">
                {BODY_SHAPE_OPTIONS.map((shape) => {
                  const active = build.bodyShape === shape.id
                  return (
                    <button
                      key={shape.id}
                      type="button"
                      onClick={() =>
                        setBuild((prev) => ({ ...prev, bodyShape: shape.id as BodyShapeId }))
                      }
                      className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                        active
                          ? 'border-primary bg-primary/10 text-primary ring-2 ring-primary/30'
                          : 'border-border/70 bg-background/60 hover:border-primary/40'
                      }`}
                    >
                      {shape.label}
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Espécie (D&amp;D 5.5 · Livro do Jogador 2024)
              </p>
              {renderSpriteGrid(speciesOptions, build.species, (id) => {
                const sp = speciesOptions.find((o) => o.id === id)
                setBuild((prev) => ({
                  ...prev,
                  species: id,
                  bodyShape: sp?.defaultBodyShape ?? prev.bodyShape,
                }))
              })}
            </div>
          </div>
        )}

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
            {renderSpriteGrid(hairOptions, build.hair, (id) =>
              setBuild((prev) => ({ ...prev, hair: id })),
            )}
          </div>
        )}

        {activeTab === 'face' && (
          <div className="space-y-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Acessórios Faciais
              </p>
              {renderSpriteGrid(faceAccOptions, build.faceAccessory, (id) =>
                setBuild((prev) => ({ ...prev, faceAccessory: id })),
              )}
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Barba / Bigode
              </p>
              {renderSpriteGrid(facialHairOptions, build.facialHair, (id) =>
                setBuild((prev) => ({ ...prev, facialHair: id })),
              )}
            </div>
          </div>
        )}

        {activeTab === 'armor' &&
          renderSpriteGrid(armorOptions, build.armor, (id) =>
            setBuild((prev) => ({ ...prev, armor: id })),
          )}

        {activeTab === 'hat' &&
          renderSpriteGrid(hatOptions, build.hat, (id) =>
            setBuild((prev) => ({ ...prev, hat: id })),
          )}

        {activeTab === 'back' &&
          renderSpriteGrid(backOptions, build.back, (id) =>
            setBuild((prev) => ({ ...prev, back: id })),
          )}

        {activeTab === 'weapon' &&
          renderSpriteGrid(weaponOptions, build.weapon, (id) =>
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
          renderSpriteGrid(bgOptions, build.background, (id) =>
            setBuild((prev) => ({ ...prev, background: id })),
          )}
      </div>
    </div>
  )
}
