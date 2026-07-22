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
  const [downloading, setDownloading] = useState(false)

  const canPreview = name.trim().length > 0 && (!passcodeProtected || passVerified)

  const renderPreview = useCallback(async (recipientName: string) => {
    if (!canvasRef.current || !imageUrl) return
    try {
      await renderCertificate({
        imageUrl,
        name: recipientName,
        fieldX,
        fieldY,
        fontFamily,
        fontSize,
        fontColor,
        textAlign: textAlign as CanvasTextAlign,
        imageWidth,
        imageHeight,
        canvas: canvasRef.current,
      })
    } catch {
    }
  }, [imageUrl, fieldX, fieldY, fontFamily, fontSize, fontColor, textAlign, imageWidth, imageHeight])

  useEffect(() => {
    if (canPreview) {
      renderPreview(name.trim())
    }
  }, [canPreview, name, renderPreview])

  async function handleVerifyPass() {
    setVerifying(true)
    setPassError(null)
    const result = await verifyPasscode(certificateId, passcode)
    if (result.valid) {
      setPassVerified(true)
    } else {
      setPassError("That pass isn't right — check with whoever shared it with you")
    }
    setVerifying(false)
  }

  function canDownload(): boolean {
    return canPreview
  }

  async function downloadAs(type: 'pdf' | 'jpg') {
    if (!canDownload() || !canvasRef.current) return
    setDownloading(true)

    try {
      await renderPreview(name.trim())

      if (type === 'jpg') {
        const link = document.createElement('a')
        link.download = `${name.trim().replace(/\s+/g, '_')}-certificate.jpg`
        link.href = canvasRef.current.toDataURL('image/jpeg', 1)
        link.click()
      } else {
        const jsPDF = (await import('jspdf')).default
        const imgData = canvasRef.current.toDataURL('image/jpeg', 1)
        const pdf = new jsPDF({
          orientation: imageWidth > imageHeight ? 'landscape' : 'portrait',
          unit: 'px',
          format: [imageWidth, imageHeight],
        })
        pdf.addImage(imgData, 'JPEG', 0, 0, imageWidth, imageHeight)
        pdf.save(`${name.trim().replace(/\s+/g, '_')}-certificate.pdf`)
      }

      insertClaim(certificateId, name.trim())
    } catch {
    }

    setDownloading(false)
  }

  const aspectRatio = imageWidth / imageHeight
  const displayWidth = Math.min(600, imageWidth)
  const displayHeight = displayWidth / aspectRatio

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="w-full max-w-md space-y-5">
        <div>
          <label htmlFor="name" className="neon-label">Full Name</label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. John Doe"
            maxLength={100}
            className="neon-input"
          />
        </div>

        {passcodeProtected && !passVerified && (
          <div>
            <label htmlFor="passcode" className="neon-label">Pass Code</label>
            <div className="mt-1 flex gap-2">
              <input
                id="passcode"
                type="text"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter pass code"
                className="neon-input flex-1"
              />
              <button
                onClick={handleVerifyPass}
                disabled={verifying || !passcode.trim()}
                className="neon-btn-primary text-xs px-5"
              >
                {verifying ? '...' : 'VERIFY'}
              </button>
            </div>
            {passError && (
              <div className="mt-2 border-2 border-neon-danger/40 bg-neon-danger/5 p-2">
                <span className="font-mono text-[11px] text-neon-danger">{passError}</span>
              </div>
            )}
          </div>
        )}

        {canPreview && (
          <div className="pt-4 space-y-5">
            <div
              className="neon-card overflow-hidden mx-auto"
              style={{ width: displayWidth, height: displayHeight, maxWidth: '100%' }}
            >
              <canvas
                ref={canvasRef}
                width={imageWidth}
                height={imageHeight}
                style={{ width: displayWidth, height: displayHeight }}
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => downloadAs('pdf')}
                disabled={downloading}
                className="neon-btn-primary flex-1 text-xs"
              >
                {downloading ? 'DOWNLOADING...' : 'PDF'}
              </button>
              <button
                onClick={() => downloadAs('jpg')}
                disabled={downloading}
                className="neon-btn-secondary flex-1 text-xs"
              >
                {downloading ? 'DOWNLOADING...' : 'JPG'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
