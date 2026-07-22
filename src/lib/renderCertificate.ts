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

export function renderCertificate({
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
  return new Promise((resolve, reject) => {
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      reject(new Error('Could not get canvas context'))
      return
    }

    canvas.width = imageWidth
    canvas.height = imageHeight

    const img = new Image()
    img.crossOrigin = 'anonymous'

    img.onload = () => {
      ctx.drawImage(img, 0, 0, imageWidth, imageHeight)

      const x = (fieldX / 100) * imageWidth
      const y = (fieldY / 100) * imageHeight

      ctx.textAlign = textAlign
      ctx.textBaseline = 'middle'
      ctx.font = `${fontSize}px ${fontFamily}`
      ctx.fillStyle = fontColor

      let renderX = x
      if (textAlign === 'center') renderX = x
      else if (textAlign === 'left') renderX = x
      else if (textAlign === 'right') renderX = x

      ctx.fillText(name, renderX, y)
      resolve()
    }

    img.onerror = () => reject(new Error('Failed to load image'))
    img.src = imageUrl
  })
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: string): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, 1)
  })
}
