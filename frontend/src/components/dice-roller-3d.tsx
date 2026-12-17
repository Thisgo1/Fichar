import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { Button } from '@/components/ui/button'

export type DiceSides = 4 | 6 | 8 | 10 | 12 | 20

const DICE_OPTIONS: DiceSides[] = [4, 6, 8, 10, 12, 20]

interface RollEntry {
  id: number
  sides: DiceSides
  value: number
}

function createDiceGeometry(sides: DiceSides): THREE.BufferGeometry {
  switch (sides) {
    case 4:
      return new THREE.TetrahedronGeometry(1.15)
    case 6:
      return new THREE.BoxGeometry(1.4, 1.4, 1.4)
    case 8:
      return new THREE.OctahedronGeometry(1.15)
    case 10:
      return new THREE.CylinderGeometry(0.95, 0.95, 1.15, 5, 1)
    case 12:
      return new THREE.DodecahedronGeometry(1.05)
    case 20:
      return new THREE.IcosahedronGeometry(1.1)
  }
}

function createNumberTexture(value: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256)
    ctx.beginPath()
    ctx.arc(128, 128, 72, 0, Math.PI * 2)
    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)'
    ctx.fill()
    ctx.font = 'bold 112px system-ui, -apple-system, sans-serif'
    ctx.fillStyle = '#f8fafc'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(String(value), 128, 134)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.needsUpdate = true
  return texture
}

export function DiceRoller3D() {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [rolls, setRolls] = useState<RollEntry[]>([])
  const [activeRoll, setActiveRoll] = useState<RollEntry | null>(null)
  const [rolling, setRolling] = useState(false)
  const animRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (animRef.current !== null) {
        cancelAnimationFrame(animRef.current)
      }
    }
  }, [])

  function rollDice(sides: DiceSides): void {
    const value = 1 + Math.floor(Math.random() * sides)
    const entry: RollEntry = { id: Date.now() + Math.random(), sides, value }
    setActiveRoll(entry)
    setRolls((prev) => [entry, ...prev].slice(0, 6))

    const container = containerRef.current
    if (!container) return

    // Guard for environments without WebGL (e.g., jsdom tests)
    let renderer: THREE.WebGLRenderer | null = null
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true })
    } catch {
      return
    }

    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current)
    }

    const width = container.clientWidth || 220
    const height = container.clientHeight || 130
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.setSize(width, height)

    container.innerHTML = ''
    container.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100)
    camera.position.set(0, 1.4, 4.2)
    camera.lookAt(0, 0, 0)

    const ambient = new THREE.AmbientLight(0xffffff, 0.75)
    const dir = new THREE.DirectionalLight(0xffffff, 1.2)
    dir.position.set(3, 5, 4)
    scene.add(ambient, dir)

    const geometry = createDiceGeometry(sides)
    const material = new THREE.MeshStandardMaterial({
      color: sides === 20 ? 0xe11d48 : 0x1e293b,
      roughness: 0.35,
      metalness: 0.25,
      flatShading: true,
    })
    const mesh = new THREE.Mesh(geometry, material)
    const edgesGeo = new THREE.EdgesGeometry(geometry)
    const edgesMat = new THREE.LineBasicMaterial({ color: 0xf8fafc, transparent: true, opacity: 0.75 })
    const edges = new THREE.LineSegments(edgesGeo, edgesMat)
    mesh.add(edges)
    scene.add(mesh)

    const numTexture = createNumberTexture(value)
    const numMaterial = new THREE.SpriteMaterial({
      map: numTexture,
      transparent: true,
      opacity: 0,
      depthTest: false,
    })
    const numSprite = new THREE.Sprite(numMaterial)
    numSprite.position.set(0, 0, 1.35)
    numSprite.scale.set(0.9, 0.9, 1)
    scene.add(numSprite)

    setRolling(true)
    const start = performance.now()
    const duration = 900
    const spinX = (Math.random() > 0.5 ? 1 : -1) * (Math.PI * 4)
    const spinY = (Math.random() > 0.5 ? 1 : -1) * (Math.PI * 4)

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const easeOut = 1 - Math.pow(1 - t, 3)

      // Bounce arc on Y axis
      const bounce = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) * 1.1
      mesh.position.y = bounce
      mesh.rotation.x = spinX * easeOut
      mesh.rotation.y = spinY * easeOut

      numSprite.position.y = bounce
      if (t > 0.55) {
        const reveal = Math.min(1, (t - 0.55) / 0.35)
        numMaterial.opacity = reveal
        const s = 0.7 + 0.35 * reveal
        numSprite.scale.set(s, s, 1)
      }

      renderer!.render(scene, camera)

      if (t < 1) {
        animRef.current = requestAnimationFrame(tick)
      } else {
        setRolling(false)
        geometry.dispose()
        material.dispose()
        edgesGeo.dispose()
        edgesMat.dispose()
        numTexture.dispose()
        numMaterial.dispose()
      }
    }

    animRef.current = requestAnimationFrame(tick)
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-card p-3 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
          Rolador 3D (Three.js)
        </span>
        {activeRoll && (
          <span
            data-testid="dice-result"
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              activeRoll.sides === 20 && activeRoll.value === 20
                ? 'bg-emerald-100 text-emerald-800'
                : activeRoll.sides === 20 && activeRoll.value === 1
                  ? 'bg-rose-100 text-rose-700'
                  : 'bg-secondary text-foreground'
            }`}
          >
            d{activeRoll.sides} → {activeRoll.value}
          </span>
        )}
      </div>

      <div
        aria-label="Bandeja de dados 3D"
        className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-lg border bg-gradient-to-b from-slate-900 to-slate-800 text-xs text-slate-300"
      >
        <div ref={containerRef} className="h-full w-full" />
        {!activeRoll && (
          <span className="pointer-events-none absolute">Clique em um dado abaixo para rolar em 3D</span>
        )}
        {rolling && (
          <span className="pointer-events-none absolute bottom-1.5 right-2 text-[10px] text-slate-400">
            rolando...
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {DICE_OPTIONS.map((sides) => (
          <Button
            key={sides}
            type="button"
            size="sm"
            variant="outline"
            onClick={() => rollDice(sides)}
          >
            d{sides}
          </Button>
        ))}
      </div>

      {rolls.length > 0 && (
        <div className="flex flex-wrap gap-1.5 text-[11px] text-muted-foreground">
          {rolls.map((r) => (
            <span key={r.id} className="rounded bg-muted px-1.5 py-0.5">
              d{r.sides}: <strong>{r.value}</strong>
            </span>
          ))}
        </div>
      )}
    </div>
  )
}
