import { useMemo, useRef, useState } from 'react'
import { Check, Copy, Dices, Download, RotateCcw, Save } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PixelAvatarCanvas } from '@/components/pixel-avatar-canvas'
import {
  ARMOR_OPTIONS,
  BACK_OPTIONS,
  BACKGROUND_OPTIONS,
  BODY_SHAPE_OPTIONS,
  DEFAULT_CHARACTER_BUILD,
  EXPRESSION_OPTIONS,
  FACE_ACCESSORY_OPTIONS,
  FACIAL_HAIR_OPTIONS,
  filterOptionsBySystem,
  HAIR_OPTIONS,
  HAIR_SWATCHES,
  HAT_OPTIONS,
  KENNEY_FACE_OPTIONS,
  KENNEY_HAIR_OPTIONS,
  KENNEY_PANTS_OPTIONS,
  KENNEY_SHIRT_OPTIONS,
  KENNEY_SHOES_OPTIONS,
  SKIN_SWATCHES,
  SPECIES_OPTIONS,
  WEAPON_OPTIONS,
  type AvatarStyleId,
  type BodyShapeId,
  type CharacterBuild,
  type LayerCategory,
  type RpgSystemFilter,
  type SpeciesOption,
  type SpriteOption,
} from '@/data/pixel-creator-assets'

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
  const [kenneyTab, setKenneyTab] = useState<'face' | 'hair' | 'shirt' | 'pants' | 'shoes' | 'skin' | 'background'>('hair')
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
  const activeStyle: AvatarStyleId = build.style ?? 'chibi'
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
  const exprOptions = useMemo(() => filterOptionsBySystem(EXPRESSION_OPTIONS, activeSystem), [activeSystem])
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
    const nextExprs = filterOptionsBySystem(EXPRESSION_OPTIONS, nextSystem)
    const nextFaceAcc = filterOptionsBySystem(FACE_ACCESSORY_OPTIONS, nextSystem)
    const nextArmors = filterOptionsBySystem(ARMOR_OPTIONS, nextSystem)
    const nextHats = filterOptionsBySystem(HAT_OPTIONS, nextSystem)
    const nextBacks = filterOptionsBySystem(BACK_OPTIONS, nextSystem)
    const nextWeapons = filterOptionsBySystem(WEAPON_OPTIONS, nextSystem)
    setBuild((prev) => ({
      ...prev,
      background: nextBgs.some((o) => o.id === prev.background) ? prev.background : (nextBgs[1]?.id ?? nextBgs[0].id),
      species: nextSpecies.some((o) => o.id === prev.species) ? prev.species : nextSpecies[0].id,
      expression: nextExprs.some((o) => o.id === prev.expression) ? prev.expression : nextExprs[0].id,
      faceAccessory: nextFaceAcc.some((o) => o.id === prev.faceAccessory) ? prev.faceAccessory : nextFaceAcc[0].id,
      armor: nextArmors.some((o) => o.id === prev.armor) ? prev.armor : nextArmors[0].id,
      hat: nextHats.some((o) => o.id === prev.hat) ? prev.hat : nextHats[0].id,
      back: nextBacks.some((o) => o.id === prev.back) ? prev.back : nextBacks[0].id,
      weapon: nextWeapons.some((o) => o.id === prev.weapon) ? prev.weapon : nextWeapons[0].id,
    }))
  }

  function handleRandomize() {
    const pickedSpecies = pickRandom(speciesOptions)
    setBuild((prev) => ({
      ...prev,
      style: prev.style ?? 'chibi',
      background: pickRandom(bgOptions).id,
      species: pickedSpecies.id,
      bodyShape: pickedSpecies.defaultBodyShape,
      skinColor: pickRandom(SKIN_SWATCHES).hex,
      expression: pickRandom(exprOptions).id,
      hair: pickRandom(hairOptions).id,
      hairColor: pickRandom(HAIR_SWATCHES).hex,
      faceAccessory: pickRandom(faceAccOptions).id,
      facialHair: pickRandom(facialHairOptions).id,
      armor: pickRandom(armorOptions).id,
      hat: pickRandom(hatOptions).id,
      back: pickRandom(backOptions).id,
      weapon: pickRandom(weaponOptions).id,
      kenneyFace: pickRandom(KENNEY_FACE_OPTIONS).id,
      kenneyHair: pickRandom(KENNEY_HAIR_OPTIONS).id,
      kenneyShirt: pickRandom(KENNEY_SHIRT_OPTIONS).id,
      kenneyPants: pickRandom(KENNEY_PANTS_OPTIONS).id,
      kenneyShoes: pickRandom(KENNEY_SHOES_OPTIONS).id,
    }))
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
                <span className="text-xs font-medium text-muted-foreground">Padrão</span>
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
          <PixelAvatarCanvas build={build} canvasRef={canvasRef} />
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
        <div className="flex flex-wrap items-center gap-1.5 border-b pb-3">
          <span className="mr-1 text-xs font-semibold text-muted-foreground">Estilo:</span>
          {(
            [
              { id: 'chibi', label: 'Chibi Pixel' },
              { id: 'kenney', label: 'Cartoon Kenney (CC0)' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setBuild((prev) => ({ ...prev, style: st.id }))}
              className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                activeStyle === st.id
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'bg-secondary/70 text-secondary-foreground hover:bg-secondary'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>

        {!lockedSystem && activeStyle === 'chibi' && (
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

        {activeStyle === 'kenney' ? (
          <>
            <div className="flex flex-wrap gap-1.5 border-b pb-3 sm:gap-2">
              {(
                [
                  { id: 'face', label: 'Rosto' },
                  { id: 'hair', label: 'Cabelo' },
                  { id: 'shirt', label: 'Camisa' },
                  { id: 'pants', label: 'Calça' },
                  { id: 'shoes', label: 'Sapato' },
                  { id: 'skin', label: 'Pele' },
                  { id: 'background', label: 'Fundo' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setKenneyTab(tab.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors sm:px-3 sm:text-sm ${
                    kenneyTab === tab.id
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'bg-secondary/60 text-secondary-foreground hover:bg-secondary'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {kenneyTab === 'face' &&
              renderSpriteGrid(KENNEY_FACE_OPTIONS, build.kenneyFace ?? 'kenney_face_1', (id) =>
                setBuild((prev) => ({ ...prev, kenneyFace: id })),
              )}

            {kenneyTab === 'hair' && (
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
                            ? 'scale-110 border-primary ring-2 ring-primary/40'
                            : 'border-border/80'
                        }`}
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>
                </div>
                {renderSpriteGrid(KENNEY_HAIR_OPTIONS, build.kenneyHair ?? 'kenney_hair_1', (id) =>
                  setBuild((prev) => ({ ...prev, kenneyHair: id })),
                )}
              </div>
            )}

            {kenneyTab === 'shirt' &&
              renderSpriteGrid(KENNEY_SHIRT_OPTIONS, build.kenneyShirt ?? 'kenney_shirt_blue', (id) =>
                setBuild((prev) => ({ ...prev, kenneyShirt: id })),
              )}

            {kenneyTab === 'pants' &&
              renderSpriteGrid(KENNEY_PANTS_OPTIONS, build.kenneyPants ?? 'kenney_pants_navy', (id) =>
                setBuild((prev) => ({ ...prev, kenneyPants: id })),
              )}

            {kenneyTab === 'shoes' &&
              renderSpriteGrid(KENNEY_SHOES_OPTIONS, build.kenneyShoes ?? 'kenney_shoes_black', (id) =>
                setBuild((prev) => ({ ...prev, kenneyShoes: id })),
              )}

            {kenneyTab === 'skin' && (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Tom de Pele
                </p>
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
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
                          className="h-7 w-7 shrink-0 rounded-full border border-black/20 shadow-inner"
                          style={{ backgroundColor: swatch.hex }}
                        />
                        <span className="text-xs font-medium">{swatch.label}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}

            {kenneyTab === 'background' &&
              renderSpriteGrid(BACKGROUND_OPTIONS, build.background, (id) =>
                setBuild((prev) => ({ ...prev, background: id })),
              )}
          </>
        ) : (
        <>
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
                Expressão / Olhos
              </p>
              {renderSpriteGrid(exprOptions, build.expression, (id) =>
                setBuild((prev) => ({ ...prev, expression: id })),
              )}
            </div>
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
        </>
        )}
      </div>
    </div>
  )
}
