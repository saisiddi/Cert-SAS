"use client"

import { useEffect, useRef } from 'react'
import QRCode from 'qrcode'

interface QrModalProps {
  certificateId: string
  passcode?: string
  onClose?: () => void
  standalone?: boolean
}

export default function QrModal({ certificateId, passcode, onClose, standalone }: QrModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const claimUrl =
    `${process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '')}/claim/${certificateId}`

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, claimUrl, { width: 256, color: { dark: '#ffffff', light: '#0a0a0f' } }, (err: any) => {
        if (err) console.error(err)
      })
    }
  }, [claimUrl])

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
    } catch {
    }
  }

  async function copyPass() {
    if (passcode) {
      try {
        await navigator.clipboard.writeText(passcode)
      } catch {
      }
    }
  }

  const content = (
    <div className="neon-card-accent w-full max-w-sm p-6">
      <div className="mb-5 flex items-center justify-between border-b-2 border-neon-border pb-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-white">
          {standalone ? 'SHARE' : 'PUBLISHED'}
        </h2>
          {!standalone && (
            <button
              onClick={() => onClose?.()}
              className="font-mono text-sm text-neon-muted hover:text-white transition-colors"
            >
              ✕
            </button>
          )}
      </div>

      <div className="mb-5 flex justify-center">
        <div className="border-2 border-neon-border p-2 bg-neon-bg">
          <canvas ref={canvasRef} />
        </div>
      </div>

      <div className="space-y-2">
        <button
          onClick={downloadQr}
          className="neon-btn-primary w-full text-xs"
        >
          DOWNLOAD QR CODE
        </button>
        <button
          onClick={copyLink}
          className="neon-btn-secondary w-full text-xs"
        >
          COPY LINK
        </button>
      </div>

      {passcode && (
        <div className="mt-4 border-2 border-neon-warning/40 bg-neon-warning/5 p-3">
          <p className="mb-2 text-xs font-bold uppercase tracking-wider text-neon-warning">
            Pass Code Set
          </p>
          <p className="mb-3 text-[11px] text-neon-muted leading-relaxed">
            Share the pass code separately from the QR/link for real protection.
          </p>
          <button
            onClick={copyPass}
            className="w-full border-2 border-neon-warning/40 px-4 py-2 text-xs font-bold uppercase tracking-wider text-neon-warning transition-all hover:bg-neon-warning/10"
          >
            COPY PASS CODE
          </button>
        </div>
      )}

      {!standalone && (
        <button
          onClick={() => onClose?.()}
          className="mt-4 w-full font-mono text-[11px] text-neon-muted hover:text-white transition-colors"
        >
          CLOSE
        </button>
      )}
    </div>
  )

  if (standalone) return content

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-neon-bg/80 backdrop-blur-sm">
      {content}
    </div>
  )
}
