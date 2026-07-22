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
    <div className="flex flex-col items-center gap-6">
      <div className="w-full max-w-md space-y-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-gray-700"
          >
            Enter your full name
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. John Doe"
            maxLength={100}
            className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {passcodeProtected && !passVerified && (
          <div>
            <label
              htmlFor="passcode"
              className="block text-sm font-medium text-gray-700"
            >
              Enter the pass
            </label>
            <div className="mt-1 flex gap-2">
              <input
                id="passcode"
                type="text"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter pass code"
                className="block flex-1 rounded-md border border-gray-300 px-3 py-2 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
              <button
                onClick={handleVerifyPass}
                disabled={verifying || !passcode.trim()}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {verifying ? 'Checking...' : 'Verify'}
              </button>
            </div>
            {passError && (
              <p className="mt-1 text-sm text-red-600">{passError}</p>
            )}
          </div>
        )}

        {canPreview && (
          <div className="pt-4 space-y-4">
            <div
              className="overflow-hidden rounded-lg border bg-white shadow-sm mx-auto"
              style={{ width: displayWidth, height: displayHeight }}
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
                className="flex-1 rounded-md bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {downloading ? 'Downloading...' : 'Download as PDF'}
              </button>
              <button
                onClick={() => downloadAs('jpg')}
                disabled={downloading}
                className="flex-1 rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-50"
              >
                {downloading ? 'Downloading...' : 'Download as JPG'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}