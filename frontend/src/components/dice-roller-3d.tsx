import { useEffect, useRef, useState } from 'react'
import { Dices, Sparkles } from 'lucide-react'
import * as THREE from 'three'
import { Button } from '@/components/ui/button'

export type DiceSides = 4 | 6 | 8 | 10 | 12 | 20 | 100

const DICE_OPTIONS: DiceSides[] = [4, 6, 8, 10, 12, 20, 100]

interface RollEntry {
  id: number
  sides: DiceSides
  value: number
}

interface FaceInfo {
  center: THREE.Vector3
  normal: THREE.Vector3
  size: number
}

function createDiceGeometry(sides: DiceSides): THREE.BufferGeometry {
  switch (sides) {
    case 4:
      return new THREE.TetrahedronGeometry(1.2)
    case 6:
      return new THREE.BoxGeometry(1.35, 1.35, 1.35)
    case 8:
      return new THREE.OctahedronGeometry(1.18)
    case 10: {
      // Watertight 10-sided pentagonal bipyramid (5 top + 5 bottom faces)
      const r = 1.18
      const h = 1.05
      const ring: [number, number, number][] = []
      for (let i = 0; i < 5; i++) {
        const angle = (i * Math.PI * 2) / 5
        ring.push([r * Math.cos(angle), 0, r * Math.sin(angle)])
      }
      const topApex: [number, number, number] = [0, h, 0]
      const botApex: [number, number, number] = [0, -h, 0]
      const verts: number[] = []
      for (let i = 0; i < 5; i++) {
        const curr = ring[i]
        const next = ring[(i + 1) % 5]
        verts.push(...topApex, ...next, ...curr)
        verts.push(...botApex, ...curr, ...next)
      }
      const geo = new THREE.BufferGeometry()
      geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3))
      geo.computeVertexNormals()
      return geo
    }
    case 12:
      return new THREE.DodecahedronGeometry(1.08)
    case 20:
      return new THREE.IcosahedronGeometry(1.15)
    case 100:
      return createDiceGeometry(10)
  }
}

function extractFaces(geometry: THREE.BufferGeometry, sides: DiceSides): FaceInfo[] {
  if (sides === 6) {
    const h = 0.675
    return [
      { center: new THREE.Vector3(0, 0, h), normal: new THREE.Vector3(0, 0, 1), size: 0.95 },
      { center: new THREE.Vector3(0, 0, -h), normal: new THREE.Vector3(0, 0, -1), size: 0.95 },
      { center: new THREE.Vector3(h, 0, 0), normal: new THREE.Vector3(1, 0, 0), size: 0.95 },
      { center: new THREE.Vector3(-h, 0, 0), normal: new THREE.Vector3(-1, 0, 0), size: 0.95 },
      { center: new THREE.Vector3(0, h, 0), normal: new THREE.Vector3(0, 1, 0), size: 0.95 },
      { center: new THREE.Vector3(0, -h, 0), normal: new THREE.Vector3(0, -1, 0), size: 0.95 },
    ]
  }

  const nonIndexed = geometry.index ? geometry.toNonIndexed() : geometry
  const pos = nonIndexed.getAttribute('position')
  const groups: Array<{ normal: THREE.Vector3; centers: THREE.Vector3[] }> = []

  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const cb = new THREE.Vector3()
  const ab = new THREE.Vector3()

  for (let i = 0; i < pos.count; i += 3) {
    a.fromBufferAttribute(pos, i)
    b.fromBufferAttribute(pos, i + 1)
    c.fromBufferAttribute(pos, i + 2)

    cb.subVectors(c, b)
    ab.subVectors(a, b)
    const normal = new THREE.Vector3().crossVectors(cb, ab).normalize()
    const center = new THREE.Vector3().add(a).add(b).add(c).divideScalar(3)

    // Group coplanar triangles (e.g., 3 triangles per pentagon on d12)
    const existing = groups.find((g) => g.normal.dot(normal) > 0.98)
    if (existing) {
      existing.centers.push(center)
    } else {
      groups.push({ normal, centers: [center] })
    }
  }

  if (nonIndexed !== geometry) nonIndexed.dispose()

  const sizeMap: Record<DiceSides, number> = {
    4: 0.65,
    6: 0.95,
    8: 0.62,
    10: 0.55,
    12: 0.62,
    20: 0.48,
    100: 0.52,
  }

  return groups.slice(0, sides).map((g) => {
    const avg = new THREE.Vector3()
    g.centers.forEach((pt) => avg.add(pt))
    avg.divideScalar(g.centers.length)
    return { center: avg, normal: g.normal, size: sizeMap[sides] }
  })
}

function createEngravedTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 128
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  if (ctx) {
    ctx.clearRect(0, 0, 128, 128)
    ctx.font = 'bold 74px Georgia, serif'
    ctx.fillStyle = '#fef3c7'
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)'
    ctx.lineWidth = 6
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.strokeText(label, 64, 66)
    ctx.fillText(label, 64, 66)
  }
  const tex = new THREE.CanvasTexture(canvas)
  tex.needsUpdate = true
  return tex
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
    const isD100 = sides === 100
    const tensIdx = Math.floor(Math.random() * 10)
    const onesIdx = Math.floor(Math.random() * 10)
    const value = isD100
      ? (tensIdx * 10 + onesIdx === 0 ? 100 : tensIdx * 10 + onesIdx)
      : 1 + Math.floor(Math.random() * sides)

    const entry: RollEntry = { id: Date.now() + Math.random(), sides, value }
    setActiveRoll(entry)
    setRolls((prev) => [entry, ...prev].slice(0, 6))

    const container = containerRef.current
    if (!container) return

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
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100)
    const camPos = new THREE.Vector3(0, 1.35, isD100 ? 5.1 : 4.1)
    camera.position.copy(camPos)
    camera.lookAt(0, 0, 0)

    const ambient = new THREE.AmbientLight(0xffffff, 0.85)
    const dir = new THREE.DirectionalLight(0xffffff, 1.25)
    dir.position.set(3, 5, 4)
    scene.add(ambient, dir)

    const disposables: Array<{ dispose: () => void }> = []

    const buildDieMesh = (
      dieSides: DiceSides,
      color: number,
      labels: string[],
      targetFaceIndex: number,
      posX: number,
    ) => {
      const geometry = createDiceGeometry(dieSides)
      const material = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.38,
        metalness: 0.2,
        flatShading: true,
      })
      const mesh = new THREE.Mesh(geometry, material)
      const edgesGeo = new THREE.EdgesGeometry(geometry)
      const edgesMat = new THREE.LineBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.55 })
      mesh.add(new THREE.LineSegments(edgesGeo, edgesMat))
      disposables.push(geometry, material, edgesGeo, edgesMat)

      const faces = extractFaces(geometry, dieSides)
      faces.forEach((face, idx) => {
        const label = labels[idx] ?? String(idx + 1)
        const tex = createEngravedTexture(label)
        const planeGeo = new THREE.PlaneGeometry(face.size, face.size)
        const planeMat = new THREE.MeshBasicMaterial({
          map: tex,
          transparent: true,
          depthWrite: false,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        })
        const decal = new THREE.Mesh(planeGeo, planeMat)
        decal.position.copy(face.center).addScaledVector(face.normal, 0.02)
        decal.lookAt(face.center.clone().addScaledVector(face.normal, 2))
        mesh.add(decal)
        disposables.push(tex, planeGeo, planeMat)
      })

      mesh.position.set(posX, 0, 0)
      scene.add(mesh)

      const targetFace = faces[Math.min(targetFaceIndex, faces.length - 1)]
      const camDir = camPos.clone().sub(new THREE.Vector3(posX, 0, 0)).normalize()
      const targetQuat = targetFace
        ? new THREE.Quaternion().setFromUnitVectors(targetFace.normal.clone().normalize(), camDir)
        : new THREE.Quaternion()
      const spinAxis = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize()

      return { mesh, targetQuat, spinAxis }
    }

    const diceActors = isD100
      ? [
          buildDieMesh(
            10,
            0xbe123c,
            ['00', '10', '20', '30', '40', '50', '60', '70', '80', '90'],
            tensIdx,
            -1.25,
          ),
          buildDieMesh(
            10,
            0x1e293b,
            ['0', '1', '2', '3', '4', '5', '6.', '7', '8', '9.'],
            onesIdx,
            1.25,
          ),
        ]
      : [
          buildDieMesh(
            sides,
            sides === 20 ? 0xbe123c : 0x1e293b,
            Array.from({ length: sides }, (_, idx) => {
              const n = idx + 1
              return n === 6 || n === 9 ? `${n}.` : String(n)
            }),
            value - 1,
            0,
          ),
        ]

    setRolling(true)
    const start = performance.now()
    const duration = 950
    const totalSpin = Math.PI * 5

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      const easeOut = 1 - Math.pow(1 - t, 3)
      const bounce = Math.abs(Math.sin(t * Math.PI * 2.5)) * (1 - t) * 0.95

      for (const actor of diceActors) {
        actor.mesh.position.y = bounce
        const spinQuat = new THREE.Quaternion().setFromAxisAngle(actor.spinAxis, totalSpin * (1 - easeOut))
        actor.mesh.quaternion.copy(actor.targetQuat).multiply(spinQuat)
      }

      renderer!.render(scene, camera)

      if (t < 1) {
        animRef.current = requestAnimationFrame(tick)
      } else {
        for (const actor of diceActors) {
          actor.mesh.position.y = 0
          actor.mesh.quaternion.copy(actor.targetQuat)
        }
        renderer!.render(scene, camera)
        setRolling(false)
        disposables.forEach((d) => d.dispose())
      }
    }

    animRef.current = requestAnimationFrame(tick)
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-white/70 bg-white/75 p-3 shadow-[0_8px_30px_rgb(15,23,42,0.06)] backdrop-blur-md transition-all duration-200 dark:border-white/10 dark:bg-slate-900/70 dark:shadow-[0_8px_30px_rgb(0,0,0,0.45)]">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <Dices className="size-3.5 text-rose-500" />
          Rolador 3D (Three.js)
        </span>
        {activeRoll && (
          <span
            key={activeRoll.id}
            data-testid="dice-result"
            className={`animate-pop-in inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-bold ${
              activeRoll.sides === 20 && activeRoll.value === 20
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300'
                : activeRoll.sides === 20 && activeRoll.value === 1
                  ? 'bg-rose-100 text-rose-700 dark:bg-rose-950/70 dark:text-rose-300'
                  : 'bg-secondary text-foreground'
            }`}
          >
            {activeRoll.sides === 20 && activeRoll.value === 20 && <Sparkles className="size-3" />}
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
