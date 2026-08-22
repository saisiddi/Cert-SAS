"use client"

import { useState, useRef, useEffect, useCallback } from 'react'
import { renderCertificate } from '@/lib/renderCertificate'
import { verifyPasscode, insertClaim } from '@/lib/actions'

interface ClaimFormProps {
  certificateId: string
  imageUrl: string
  fieldX: number
  fieldY: number
  fontFamily: string
  fontSize: number
  fontColor: string
  textAlign: 'left' | 'center' | 'right'
  imageWidth: number
  imageHeight: number
  passcodeProtected: boolean
}

export default function ClaimForm({
  certificateId,
  imageUrl,
  fieldX,
  fieldY,
  fontFamily,
  fontSize,
  fontColor,
  textAlign,
  imageWidth,
  imageHeight,
  passcodeProtected,
}: ClaimFormProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [name, setName] = useState('')
  const [passcode, setPasscode] = useState('')
  const [passVerified, setPassVerified] = useState(false)
  const [passError, setPassError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState(false)
  const [downloading, setDownloading] = useState<'pdf' | 'jpg' | null>(null)
  const [downloaded, setDownloaded] = useState(false)
  const [imageBroken, setImageBroken] = useState(false)

  const trimmedName = name.trim()
  const canDownload = trimmedName.length > 0 && (!passcodeProtected || passVerified)

  // The template preview is always visible; the recipient's name renders live
  // as they type. The pass only gates downloads, not the preview.
  const renderPreview = useCallback(
    async (recipientName: string) => {
      if (!canvasRef.current || !imageUrl) return
      try {
        await renderCertificate({
          imageUrl,
          name: recipientName,
          fieldX: Number(fieldX),
          fieldY: Number(fieldY),
          fontFamily,
          fontSize,
          fontColor,
          textAlign: textAlign as CanvasTextAlign,
          imageWidth,
          imageHeight,
          canvas: canvasRef.current,
        })
        setImageBroken(false)
      } catch {
        setImageBroken(true)
      }
    },
    [imageUrl, fieldX, fieldY, fontFamily, fontSize, fontColor, textAlign, imageWidth, imageHeight]
  )

  useEffect(() => {
    renderPreview(trimmedName)
  }, [trimmedName, renderPreview])

  async function handleVerifyPass() {
    if (!passcode.trim() || verifying) return
    setVerifying(true)
    setPassError(null)
    const result = await verifyPasscode(certificateId, passcode.trim())
    setVerifying(false)
    if (result.valid) {
      setPassVerified(true)
    } else if (result.throttled) {
      setPassError(result.error || 'Too many attempts. Wait a minute and try again.')
    } else {
      setPassError("That pass isn't right — check with whoever shared it with you")
    }
  }

  async function downloadAs(type: 'pdf' | 'jpg') {
    if (!canDownload || downloading || !canvasRef.current) return
    setDownloading(type)

    try {
      await renderPreview(trimmedName)
      const safeName = trimmedName.replace(/[^\w\s-]/g, '').replace(/\s+/g, '_')

      if (type === 'jpg') {
        const link = document.createElement('a')
        link.download = `${safeName}-certificate.jpg`
        link.href = canvasRef.current.toDataURL('image/jpeg', 0.95)
        link.click()
      } else {
        const jsPDF = (await import('jspdf')).default
        const imgData = canvasRef.current.toDataURL('image/jpeg', 0.95)
        const pdf = new jsPDF({
          orientation: imageWidth > imageHeight ? 'landscape' : 'portrait',
          unit: 'px',
          format: [imageWidth, imageHeight],
        })
        pdf.addImage(imgData, 'JPEG', 0, 0, imageWidth, imageHeight)
        pdf.save(`${safeName}-certificate.pdf`)
      }

      setDownloaded(true)
      setTimeout(() => setDownloaded(false), 4000)
      // Fire-and-forget claim log — must never block the download (FR-33).
      insertClaim(certificateId, trimmedName)
    } catch {
      setImageBroken(true)
    }

    setDownloading(null)
  }

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="card-pop w-full overflow-hidden" style={{ maxWidth: 640 }}>
        {imageBroken ? (
          <div className="flex aspect-[3/2] items-center justify-center bg-smoke p-8">
            <p className="text-center font-sans text-sm font-bold text-mute">
              The template image could not be loaded. Please refresh the page.
            </p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            width={imageWidth}
            height={imageHeight}
            className="block h-auto w-full"
          />
        )}
      </div>

      <div className="w-full max-w-md space-y-5">
        <div>
          <label htmlFor="name" className="label">
            Your full name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Jane Doe"
            maxLength={100}
            autoFocus
            className="input text-base"
          />
          <p className="mt-2 font-sans text-xs font-medium text-mute">
            Type your name — the preview above updates live.
          </p>
        </div>

        {passcodeProtected && !passVerified && (
          <div className="rounded-brut border-2 border-black bg-brand p-4 shadow-brut">
            <label htmlFor="passcode" className="label !text-ink/70">
              Pass code
            </label>
            <p className="mb-3 font-sans text-[11px] font-medium leading-relaxed text-ink/80">
              This certificate is protected. Enter the pass code shared with you to
              unlock the download buttons.
            </p>
            <div className="flex gap-2">
              <input
                id="passcode"
                type="text"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleVerifyPass()
                }}
                placeholder="Enter pass code"
                className="input flex-1"
              />
              <button
                onClick={handleVerifyPass}
                disabled={verifying || !passcode.trim()}
                className="btn-secondary px-5 text-xs"
              >
                {verifying ? '…' : 'VERIFY'}
              </button>
            </div>
            {passError && (
              <div className="mt-3 rounded-brut border-2 border-black bg-white p-2 shadow-brut-xs">
                <span className="font-sans text-[12px] font-bold text-danger">{passError}</span>
              </div>
            )}
          </div>
        )}

        {passcodeProtected && passVerified && (
          <div className="rounded-brut border-2 border-black bg-sage p-3 shadow-brut-xs">
            <span className="font-sans text-[12px] font-bold text-ink">
              Pass verified ✓ — you can download now
            </span>
          </div>
        )}

        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() => downloadAs('pdf')}
            disabled={!canDownload || downloading !== null}
            className="btn-primary flex-1 py-3 text-xs"
          >
            {downloading === 'pdf' ? 'PREPARING…' : 'DOWNLOAD PDF'}
          </button>
          <button
            onClick={() => downloadAs('jpg')}
            disabled={!canDownload || downloading !== null}
            className="btn-secondary flex-1 py-3 text-xs"
          >
            {downloading === 'jpg' ? 'PREPARING…' : 'DOWNLOAD JPG'}
          </button>
        </div>

        {downloaded && (
          <p className="text-center font-sans text-[12px] font-bold text-ink">
            Your certificate is downloading — check your downloads folder.
          </p>
        )}
      </div>
    </div>
  )
}
