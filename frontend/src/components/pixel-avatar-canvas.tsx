import { useEffect, useRef } from 'react'
import {
  ARMOR_OPTIONS,
  BACK_OPTIONS,
  BACKGROUND_OPTIONS,
  BODY_SHAPE_OPTIONS,
  DEFAULT_CHARACTER_BUILD,
  EXPRESSION_OPTIONS,
  FACE_ACCESSORY_OPTIONS,
  FACIAL_HAIR_OPTIONS,
  HAIR_OPTIONS,
  HAT_OPTIONS,
  KENNEY_FACE_OPTIONS,
  KENNEY_HAIR_OPTIONS,
  KENNEY_PANTS_OPTIONS,
  KENNEY_SHIRT_OPTIONS,
  KENNEY_SHOES_OPTIONS,
  SPECIES_OPTIONS,
  WEAPON_OPTIONS,
  type CharacterBuild,
} from '@/data/pixel-creator-assets'

export const NATIVE_PIXEL_SIZE = 128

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

export function tintImageToCanvas(
  img: HTMLImageElement,
  hex: string,
  mode: 'multiply-bright' | 'skin',
  hairMask: 'none' | 'top' | 'full' = 'none',
): HTMLCanvasElement {
  const off = document.createElement('canvas')
  off.width = NATIVE_PIXEL_SIZE
  off.height = NATIVE_PIXEL_SIZE
  const ctx = off.getContext('2d')
  if (!ctx) return off
  ctx.imageSmoothingEnabled = false
  ctx.drawImage(img, 0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)

  const [tr, tg, tb] = hexToRgb(hex)
  const imageData = ctx.getImageData(0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)
  const data = imageData.data

  for (let y = 0; y < NATIVE_PIXEL_SIZE; y++) {
    for (let x = 0; x < NATIVE_PIXEL_SIZE; x++) {
      const i = (y * NATIVE_PIXEL_SIZE + x) * 4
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

      const lum = (r + g + b) / 3
      if (lum < 75) continue

      if (mode === 'skin') {
        if (r - b >= 3 && r - b <= 34 && lum > 110) {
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

interface PixelAvatarCanvasProps {
  build: Partial<CharacterBuild>
  canvasRef?: React.RefObject<HTMLCanvasElement | null>
  className?: string
  showBackground?: boolean
}

export function PixelAvatarCanvas({
  build: rawBuild,
  canvasRef: externalRef,
  className = 'h-full w-full',
  showBackground = true,
}: PixelAvatarCanvasProps) {
  const internalRef = useRef<HTMLCanvasElement | null>(null)
  const canvasRef = externalRef ?? internalRef
  const build: CharacterBuild = { ...DEFAULT_CHARACTER_BUILD, ...rawBuild }

  useEffect(() => {
    let cancelled = false

    async function render() {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.imageSmoothingEnabled = false
      ctx.clearRect(0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)

      const bgOpt = BACKGROUND_OPTIONS.find((o) => o.id === build.background)
      const speciesOpt = SPECIES_OPTIONS.find((o) => o.id === build.species)
      const shapeOpt = BODY_SHAPE_OPTIONS.find((o) => o.id === build.bodyShape) ?? BODY_SHAPE_OPTIONS[0]
      const exprOpt = EXPRESSION_OPTIONS.find((o) => o.id === build.expression)
      const hairOpt = HAIR_OPTIONS.find((o) => o.id === build.hair)
      const faceAccOpt = FACE_ACCESSORY_OPTIONS.find((o) => o.id === build.faceAccessory)
      const facialHairOpt = FACIAL_HAIR_OPTIONS.find((o) => o.id === build.facialHair)
      const armorOpt = ARMOR_OPTIONS.find((o) => o.id === build.armor)
      const hatOpt = HAT_OPTIONS.find((o) => o.id === build.hat)
      const backOpt = BACK_OPTIONS.find((o) => o.id === build.back)
      const weaponOpt = WEAPON_OPTIONS.find((o) => o.id === build.weapon)

      try {
        if (showBackground && bgOpt?.src) {
          const bgImg = await loadImage(bgOpt.src)
          if (cancelled) return
          ctx.drawImage(bgImg, 0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)
        }

        const charCanvas = document.createElement('canvas')
        charCanvas.width = NATIVE_PIXEL_SIZE
        charCanvas.height = NATIVE_PIXEL_SIZE
        const charCtx = charCanvas.getContext('2d')
        if (!charCtx) return
        charCtx.imageSmoothingEnabled = false

        if (build.style === 'kenney') {
          const kBody = await loadImage('/pixel-creator/kenney/kenney_body.png')
          if (cancelled) return
          charCtx.drawImage(tintImageToCanvas(kBody, build.skinColor, 'skin'), 0, 0)

          const kShoe = KENNEY_SHOES_OPTIONS.find((o) => o.id === build.kenneyShoes)
          if (kShoe?.src) {
            const img = await loadImage(kShoe.src)
            if (cancelled) return
            charCtx.drawImage(img, 0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)
          }

          const kPants = KENNEY_PANTS_OPTIONS.find((o) => o.id === build.kenneyPants)
          if (kPants?.src) {
            const img = await loadImage(kPants.src)
            if (cancelled) return
            charCtx.drawImage(img, 0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)
          }

          const kShirt = KENNEY_SHIRT_OPTIONS.find((o) => o.id === build.kenneyShirt)
          if (kShirt?.src) {
            const img = await loadImage(kShirt.src)
            if (cancelled) return
            charCtx.drawImage(img, 0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)
          }

          const kFace = KENNEY_FACE_OPTIONS.find((o) => o.id === build.kenneyFace)
          if (kFace?.src) {
            const img = await loadImage(kFace.src)
            if (cancelled) return
            charCtx.drawImage(img, 0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)
          }

          const kHair = KENNEY_HAIR_OPTIONS.find((o) => o.id === build.kenneyHair)
          if (kHair?.src) {
            const img = await loadImage(kHair.src)
            if (cancelled) return
            charCtx.drawImage(tintImageToCanvas(img, build.hairColor, 'multiply-bright'), 0, 0)
          }

          ctx.save()
          ctx.translate(64, 113)
          ctx.scale(shapeOpt.scaleX, shapeOpt.scaleY)
          ctx.translate(-64, -113)
          ctx.drawImage(charCanvas, 0, 0)
          ctx.restore()
          return
        }

        if (backOpt?.src) {
          const backImg = await loadImage(backOpt.src)
          if (cancelled) return
          charCtx.drawImage(backImg, 0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)
        }

        const baseImg = await loadImage('/pixel-creator/base_body.png')
        if (cancelled) return
        charCtx.drawImage(tintImageToCanvas(baseImg, build.skinColor, 'skin'), 0, 0)

        if (exprOpt?.src) {
          const exprImg = await loadImage(exprOpt.src)
          if (cancelled) return
          charCtx.drawImage(tintImageToCanvas(exprImg, build.skinColor, 'skin'), 0, 0)
        }

        if (armorOpt?.src) {
          const armorImg = await loadImage(armorOpt.src)
          if (cancelled) return
          charCtx.drawImage(armorImg, 0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)
        }

        if (weaponOpt?.hideRightArm) {
          charCtx.clearRect(0, 78, 51, 16)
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
          charCtx.drawImage(hatImg, 0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)
        }

        if (facialHairOpt?.src) {
          const facialImg = await loadImage(facialHairOpt.src)
          if (cancelled) return
          charCtx.drawImage(tintImageToCanvas(facialImg, build.hairColor, 'multiply-bright'), 0, 0)
        }

        if (faceAccOpt?.src) {
          const faceAccImg = await loadImage(faceAccOpt.src)
          if (cancelled) return
          charCtx.drawImage(faceAccImg, 0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)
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
            charCtx.drawImage(speciesImg, 0, 0, NATIVE_PIXEL_SIZE, NATIVE_PIXEL_SIZE)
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
  }, [
    build.armor,
    build.back,
    build.background,
    build.bodyShape,
    build.expression,
    build.faceAccessory,
    build.facialHair,
    build.hair,
    build.hairColor,
    build.hat,
    build.kenneyFace,
    build.kenneyHair,
    build.kenneyPants,
    build.kenneyShirt,
    build.kenneyShoes,
    build.skinColor,
    build.species,
    build.style,
    build.weapon,
    canvasRef,
    showBackground,
  ])

  return (
    <canvas
      ref={canvasRef}
      width={NATIVE_PIXEL_SIZE}
      height={NATIVE_PIXEL_SIZE}
      className={className}
      style={{ imageRendering: 'pixelated' }}
    />
  )
}
