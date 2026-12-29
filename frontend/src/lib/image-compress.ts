const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp'])
const MAX_RAW_FILE_BYTES = 15 * 1024 * 1024

export interface CompressImageOptions {
  maxDimension?: number
  quality?: number
}

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Falha ao ler arquivo de imagem'))
      }
    }
    reader.onerror = () => reject(new Error('Falha ao ler arquivo de imagem'))
    reader.readAsDataURL(file)
  })
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Não foi possível decodificar a imagem selecionada'))
    img.src = src
  })
}

export async function compressMapImageFile(
  file: File,
  options: CompressImageOptions = {},
): Promise<string> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error('Selecione uma imagem PNG, JPEG ou WebP')
  }
  if (file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('A imagem original deve ter no máximo 15 MB')
  }

  const maxDimension = options.maxDimension ?? 1920
  const quality = options.quality ?? 0.82

  const rawDataUrl = await readFileAsDataUrl(file)
  const img = await loadImage(rawDataUrl)

  const naturalWidth = Math.max(1, img.naturalWidth || img.width || 800)
  const naturalHeight = Math.max(1, img.naturalHeight || img.height || 600)
  const scale = Math.min(1, maxDimension / Math.max(naturalWidth, naturalHeight))
  const targetWidth = Math.max(1, Math.round(naturalWidth * scale))
  const targetHeight = Math.max(1, Math.round(naturalHeight * scale))

  const canvas = document.createElement('canvas')
  canvas.width = targetWidth
  canvas.height = targetHeight
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    return rawDataUrl
  }

  ctx.drawImage(img, 0, 0, targetWidth, targetHeight)

  const webp = canvas.toDataURL('image/webp', quality)
  if (webp.startsWith('data:image/webp;base64,')) {
    return webp
  }

  const jpeg = canvas.toDataURL('image/jpeg', quality)
  if (jpeg.startsWith('data:image/jpeg;base64,')) {
    return jpeg
  }

  return canvas.toDataURL('image/png')
}
