export type ProceduralDungeonTheme = 'masmorra' | 'caverna' | 'cripta'

interface RoomRect {
  col: number
  row: number
  w: number
  h: number
  cx: number
  cy: number
}

const THEME_PALETTE: Record<
  ProceduralDungeonTheme,
  { bg: string; floor: string; floorAlt: string; wall: string; glow: string; accent: string }
> = {
  masmorra: {
    bg: '#0f1318',
    floor: '#333a45',
    floorAlt: '#2a303a',
    wall: '#64748b',
    glow: '#fb923c',
    accent: '#eab308',
  },
  caverna: {
    bg: '#16110d',
    floor: '#4a3b2c',
    floorAlt: '#3b2e22',
    wall: '#785c42',
    glow: '#38bdf8',
    accent: '#2dd4bf',
  },
  cripta: {
    bg: '#090d16',
    floor: '#1e293b',
    floorAlt: '#172030',
    wall: '#475569',
    glow: '#818cf8',
    accent: '#38bdf8',
  },
}

export function generateProceduralDungeonSvg(
  cols: number,
  rows: number,
  theme: ProceduralDungeonTheme = 'masmorra',
): string {
  const cell = 48
  const width = cols * cell
  const height = rows * cell
  const pal = THEME_PALETTE[theme]

  const rooms: RoomRect[] = []
  const targetRooms = Math.max(4, Math.min(9, Math.floor((cols * rows) / 45)))

  for (let attempt = 0; attempt < 140 && rooms.length < targetRooms; attempt++) {
    const w = 3 + Math.floor(Math.random() * Math.min(5, Math.max(3, Math.floor(cols / 4))))
    const h = 3 + Math.floor(Math.random() * Math.min(4, Math.max(3, Math.floor(rows / 4))))
    const maxCol = Math.max(1, cols - w - 1)
    const maxRow = Math.max(1, rows - h - 1)
    const col = 1 + Math.floor(Math.random() * maxCol)
    const row = 1 + Math.floor(Math.random() * maxRow)

    const overlaps = rooms.some(
      (r) =>
        col < r.col + r.w + 1 &&
        col + w + 1 > r.col &&
        row < r.row + r.h + 1 &&
        row + h + 1 > r.row,
    )
    if (!overlaps) {
      rooms.push({
        col,
        row,
        w,
        h,
        cx: col + Math.floor(w / 2),
        cy: row + Math.floor(h / 2),
      })
    }
  }

  if (rooms.length === 0) {
    rooms.push({
      col: 1,
      row: 1,
      w: Math.max(3, cols - 2),
      h: Math.max(3, rows - 2),
      cx: Math.floor(cols / 2),
      cy: Math.floor(rows / 2),
    })
  }

  const corridors: string[] = []
  for (let i = 1; i < rooms.length; i++) {
    const a = rooms[i - 1]
    const b = rooms[i]
    const minC = Math.min(a.cx, b.cx)
    const maxC = Math.max(a.cx, b.cx)
    const minR = Math.min(a.cy, b.cy)
    const maxR = Math.max(a.cy, b.cy)

    corridors.push(
      `<rect x="${minC * cell}" y="${a.cy * cell}" width="${(maxC - minC + 1) * cell}" height="${cell}" fill="url(#procTiles)" stroke="${pal.wall}" stroke-width="5"/>`,
    )
    corridors.push(
      `<rect x="${b.cx * cell}" y="${minR * cell}" width="${cell}" height="${(maxR - minR + 1) * cell}" fill="url(#procTiles)" stroke="${pal.wall}" stroke-width="5"/>`,
    )
  }

  const roomSvg = rooms
    .map((r, idx) => {
      const rx = r.col * cell
      const ry = r.row * cell
      const rw = r.w * cell
      const rh = r.h * cell
      const radius = theme === 'caverna' ? 18 : 4

      const extras: string[] = []
      if (r.w >= 5 && r.h >= 4) {
        extras.push(
          `<circle cx="${rx + cell}" cy="${ry + cell}" r="11" fill="${pal.wall}" stroke="#090d16" stroke-width="3"/>`,
          `<circle cx="${rx + rw - cell}" cy="${ry + rh - cell}" r="11" fill="${pal.wall}" stroke="#090d16" stroke-width="3"/>`,
        )
      }
      if (idx === rooms.length - 1) {
        extras.push(
          `<rect x="${r.cx * cell + 10}" y="${r.cy * cell + 12}" width="28" height="24" rx="4" fill="#78350f" stroke="${pal.accent}" stroke-width="3"/>`,
        )
      }
      extras.push(
        `<circle cx="${rx + 14}" cy="${ry + 14}" r="${cell * 1.4}" fill="url(#procGlow)"/>`,
      )

      return `<g><rect x="${rx}" y="${ry}" width="${rw}" height="${rh}" rx="${radius}" fill="url(#procTiles)" stroke="${pal.wall}" stroke-width="8"/>${extras.join('')}</g>`
    })
    .join('')

  return `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">
  <defs>
    <pattern id="procTiles" width="${cell}" height="${cell}" patternUnits="userSpaceOnUse">
      <rect width="${cell}" height="${cell}" fill="${pal.floorAlt}"/>
      <rect x="2" y="2" width="${cell - 4}" height="${cell - 4}" rx="3" fill="${pal.floor}"/>
    </pattern>
    <radialGradient id="procGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="${pal.glow}" stop-opacity="0.35"/>
      <stop offset="100%" stop-color="${pal.glow}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${width}" height="${height}" fill="${pal.bg}"/>
  ${corridors.join('')}
  ${roomSvg}
</svg>`.trim()
}

const PROP_SPRITES = [
  '/pixel-creator/icons/icon_chest.png',
  '/pixel-creator/icons/icon_coin.png',
  '/pixel-creator/icons/icon_potion_red.png',
  '/pixel-creator/icons/icon_skull.png',
]

function tryLoadSprite(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

export function svgToWebpDataUrl(svg: string, width: number, height: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const svgUri = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
    const img = new Image()
    img.onload = async () => {
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        reject(new Error('Canvas indisponível'))
        return
      }
      ctx.drawImage(img, 0, 0, width, height)

      // Decora cantos de salas com sprites CC0 em pixel art da biblioteca das cartas
      ctx.imageSmoothingEnabled = false
      const sprites = (await Promise.all(PROP_SPRITES.map(tryLoadSprite))).filter(
        (s): s is HTMLImageElement => s !== null,
      )
      if (sprites.length > 0) {
        const count = Math.min(4, sprites.length)
        for (let i = 0; i < count; i++) {
          const sp = sprites[i]
          const px = Math.round(width * (0.18 + i * 0.21))
          const py = Math.round(height * (i % 2 === 0 ? 0.25 : 0.7))
          ctx.drawImage(sp, px, py, 28, 28)
        }
      }

      const webp = canvas.toDataURL('image/webp', 0.86)
      if (webp.startsWith('data:image/webp;base64,')) {
        resolve(webp)
        return
      }
      resolve(canvas.toDataURL('image/png'))
    }
    img.onerror = () => reject(new Error('Falha ao renderizar masmorra procedural'))
    img.src = svgUri
  })
}
