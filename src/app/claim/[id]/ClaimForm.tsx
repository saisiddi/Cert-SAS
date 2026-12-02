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
  const [downloadError, setDownloadError] = useState<string | null>(null)
  // Names already logged for this certificate in this browser session — keeps
  // retries / PDF+JPG double-downloads from creating duplicate claims.
  // Backed by sessionStorage so a page refresh (the classic retry loop) also
  // stays deduped; the DB unique index catches everything beyond that.
  const claimedNamesRef = useRef<Set<string>>(
    (() => {
      if (typeof window === 'undefined') return new Set()
      try {
        return new Set<string>(
          JSON.parse(sessionStorage.getItem(`claims-${certificateId}`) || '[]')
        )
      } catch {
        return new Set<string>()
      }
    })()
  )

  function markClaimed(certKey: string, lowerName: string) {
    claimedNamesRef.current.add(lowerName)
    try {
      sessionStorage.setItem(
        `claims-${certKey}`,
        JSON.stringify(Array.from(claimedNamesRef.current))
      )
    } catch {
      // storage full/blocked — ref still dedups within this mount
    }
  }

  const trimmedName = name.trim()
  const canDownload = trimmedName.length > 0 && (!passcodeProtected || passVerified)

  // The template preview is always visible; the recipient's name renders live
  // as they type. The pass only gates downloads, not the preview.
  const renderPreview = useCallback(
    async (recipientName: string, rethrow = false) => {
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
      } catch (e) {
        // Download path rethrows so its retry can fire; keep the canvas mounted.
        if (rethrow) throw e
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
    setDownloadError(null)

    try {
      // One retry — a transient template-image hiccup should never turn into a
      // dead end; the recipient would just hammer the button and log duplicates.
      try {
        await renderPreview(trimmedName, true)
      } catch {
        await new Promise((r) => setTimeout(r, 500))
        await renderPreview(trimmedName, true)
      }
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
      // Skipped when this exact name was already claimed in this session, and
      // server-side dedup catches the rest.
      if (!claimedNamesRef.current.has(trimmedName.toLowerCase())) {
        markClaimed(certificateId, trimmedName.toLowerCase())
        insertClaim(certificateId, trimmedName).catch(() => {
          claimedNamesRef.current.delete(trimmedName.toLowerCase())
        })
      }
    } catch {
      // Keep the canvas alive — only the download failed. A clear inline hint
      // tells the recipient to tap again instead of showing a broken state.
      setDownloadError("Couldn't prepare the download — please tap the button again.")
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

        {downloadError && (
          <p className="text-center font-sans text-[12px] font-bold text-danger">
            {downloadError}
          </p>
        )}

        {downloaded && (
          <p className="text-center font-sans text-[12px] font-bold text-ink">
            Your certificate is downloading — check your downloads folder.
          </p>
        )}
      </div>
    </div>
  )
}
