"use client"

export interface RenderOptions {
  imageUrl: string
  name: string
  fieldX: number
  fieldY: number
  fontFamily: string
  fontSize: number
  fontColor: string
  textAlign: CanvasTextAlign
  imageWidth: number
  imageHeight: number
  canvas: HTMLCanvasElement
}

// Cache decoded template images so the live preview doesn't re-fetch/re-decode
// the full-resolution bitmap on every keystroke.
const imageCache = new Map<string, HTMLImageElement>()

// Transient network blips (offline flap, storage hiccup, killed request) used to
// make the preview/download fail outright — the recipient would then retry and
// log duplicate claims. Retry with cache-busting so a stale failed fetch never
// sticks, and only surface an error after all attempts fail.
const LOAD_ATTEMPTS = 3
const LOAD_RETRY_DELAYS_MS = [300, 800]

function loadImageOnce(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = url
  })
}

async function loadImage(url: string): Promise<HTMLImageElement> {
  const cached = imageCache.get(url)
  if (cached) return cached

  for (let attempt = 0; attempt < LOAD_ATTEMPTS; attempt++) {
    if (attempt > 0) {
      await new Promise((r) => setTimeout(r, LOAD_RETRY_DELAYS_MS[attempt - 1]))
    }
    // Append a cache-buster on retries so the browser re-requests the image
    // instead of replaying a failed cached response.
    const attemptUrl = attempt === 0 ? url : `${url}${url.includes('?') ? '&' : '?'}retry=${attempt}`
    try {
      const img = await loadImageOnce(attemptUrl)
      imageCache.set(url, img)
      return img
    } catch {
      // try again
    }
  }
  throw new Error('Failed to load image')
}

// CSS font shorthand requires quoting family names that contain spaces.
function fontString(size: number, family: string): string {
  const quoted = family.includes(' ') ? `"${family}"` : family
  return `${size}px ${quoted}`
}

export async function renderCertificate({
  imageUrl,
  name,
  fieldX,
  fieldY,
  fontFamily,
  fontSize,
  fontColor,
  textAlign,
  imageWidth,
  imageHeight,
  canvas,
}: RenderOptions): Promise<void> {
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Could not get canvas context')

  const img = await loadImage(imageUrl)

  // Setting width/height also clears the canvas, no explicit clear needed.
  canvas.width = imageWidth
  canvas.height = imageHeight

  ctx.drawImage(img, 0, 0, imageWidth, imageHeight)

  const trimmed = name.trim()
  if (!trimmed) return

  const x = (fieldX / 100) * imageWidth
  const y = (fieldY / 100) * imageHeight

  // textAlign uses the same anchor semantics as the Fabric.js editor
  // (originX left/center/right), so the preview matches the download 1:1.
  ctx.textAlign = textAlign
  ctx.textBaseline = 'middle'
  ctx.fillStyle = fontColor

  // Shrink long names to fit between the anchor and the image edge (5% margin),
  // then truncate with an ellipsis only below the minimum size. y never moves,
  // so the baseline stays identical for every name.
  const margin = imageWidth * 0.05
  const room =
    textAlign === 'left' ? imageWidth - margin - x
    : textAlign === 'right' ? x - margin
    : 2 * Math.min(x - margin, imageWidth - x - margin)
  const maxWidth = Math.max(room, imageWidth * 0.2)
  const minSize = Math.max(12, Math.round(fontSize * 0.4))
  let size = fontSize
  ctx.font = fontString(size, fontFamily)
  while (size > minSize && ctx.measureText(trimmed).width > maxWidth) {
    size -= 1
    ctx.font = fontString(size, fontFamily)
  }
  let text = trimmed
  if (ctx.measureText(text).width > maxWidth) {
    while (text.length > 1 && ctx.measureText(`${text}…`).width > maxWidth) {
      text = text.slice(0, -1).trimEnd()
    }
    text += '…'
  }
  ctx.fillText(text, x, y)
}
