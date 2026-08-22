"use client"

import { useEffect, useRef, useState } from 'react'
import QRCode from 'qrcode'

interface QrModalProps {
  certificateId: string
  passcodeProtected?: boolean
  onClose?: () => void
  standalone?: boolean
}

export default function QrModal({
  certificateId,
  passcodeProtected,
  onClose,
  standalone,
}: QrModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [origin, setOrigin] = useState('')
  const [copied, setCopied] = useState(false)

  // Prefer the current origin so QRs are correct on localhost, preview
  // deployments, and production alike; env is only a server-side fallback.
  useEffect(() => {
    setOrigin(window.location.origin)
  }, [])

  const claimUrl = `${origin || process.env.NEXT_PUBLIC_SITE_URL || ''}/claim/${certificateId}`

  useEffect(() => {
    if (canvasRef.current && claimUrl) {
      // Black modules on white — the most scanner-friendly combination.
      QRCode.toCanvas(
        canvasRef.current,
        claimUrl,
        { width: 240, margin: 2, color: { dark: '#171e19', light: '#ffffff' } },
        (err: any) => {
          if (err) console.error(err)
        }
      )
    }
  }, [claimUrl])

  useEffect(() => {
    if (standalone || !onClose) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [standalone, onClose])

  function downloadQr() {
    const link = document.createElement('a')
    link.download = `certificate-qr-${certificateId}.png`
    if (canvasRef.current) {
      link.href = canvasRef.current.toDataURL('image/png')
      link.click()
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(claimUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
    }
  }

  const content = (
    <div className="card-pop w-full max-w-sm p-6">
      <div className="mb-5 flex items-center justify-between border-b-2 border-black pb-3">
        <h2 className="font-display text-xl font-extrabold tracking-tighter">
          {standalone ? 'Share' : 'Published 🎉'}
        </h2>
        {!standalone && (
          <button
            onClick={() => onClose?.()}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-brut border-2 border-black bg-white text-sm font-bold shadow-brut-xs transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none"
          >
            ×
          </button>
        )}
      </div>

      <div className="mb-5 flex justify-center">
        <div className="rounded-brut border-2 border-black bg-white p-3 shadow-brut">
          <canvas ref={canvasRef} width={240} height={240} />
        </div>
      </div>

      <p
        className="mb-4 truncate rounded-brut border-2 border-black bg-smoke px-3 py-2 text-center font-sans text-[11px] font-bold text-mute"
        title={claimUrl}
      >
        {claimUrl}
      </p>

      <div className="space-y-3">
        <button onClick={downloadQr} className="btn-primary w-full text-xs">
          Download QR code
        </button>
        <button onClick={copyLink} className="btn-secondary w-full text-xs">
          {copied ? 'Link copied ✓' : 'Copy link'}
        </button>
      </div>

      {passcodeProtected && (
        <div className="mt-4 rounded-brut border-2 border-black bg-brand p-3">
          <p className="mb-1 font-sans text-xs font-bold uppercase tracking-wider">
            Pass code required
          </p>
          <p className="font-sans text-[11px] font-medium leading-relaxed text-ink/80">
            Recipients must enter the pass code before they can download. Share it
            through a <span className="font-bold">different channel</span> than the
            QR/link — otherwise it adds no protection.
          </p>
        </div>
      )}

      {!standalone && (
        <button
          onClick={() => onClose?.()}
          className="btn-secondary mt-4 w-full text-[11px]"
        >
          Close
        </button>
      )}
    </div>
  )

  if (standalone) return content

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={() => onClose?.()}
    >
      <div className="animate-fade-in w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        {content}
      </div>
    </div>
  )
}
