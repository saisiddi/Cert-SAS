"use client"

import { useEffect, useRef } from 'react'
import QRCode from 'qrcode'

interface QrModalProps {
  certificateId: string
  passcode?: string
  onClose: () => void
  standalone?: boolean
}

export default function QrModal({ certificateId, passcode, onClose, standalone }: QrModalProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const claimUrl =
    `${process.env.NEXT_PUBLIC_SITE_URL || (typeof window !== 'undefined' ? window.location.origin : '')}/claim/${certificateId}`

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, claimUrl, { width: 256 }, (err: any) => {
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
    <div className="neo-panel-strong w-full rounded-[2rem] p-6 shadow-[0_30px_100px_rgba(0,0,0,0.7)]">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-black tracking-tight text-white">
          {standalone ? 'Share' : 'Certificate Published!'}
        </h2>
        {!standalone && (
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white"
          >
            ✕
          </button>
        )}
      </div>

      <div className="mb-4 flex justify-center">
        <canvas ref={canvasRef} />
      </div>

      <div className="space-y-2">
        <button
          onClick={downloadQr}
          className="neo-button-primary w-full px-4 py-2 text-sm"
        >
          Download QR Code
        </button>
        <button
          onClick={copyLink}
          className="neo-button-secondary w-full px-4 py-2 text-sm"
        >
          Copy Link
        </button>
      </div>

      {passcode && (
        <div className="mt-4 rounded-2xl border border-amber-300/20 bg-amber-300/10 p-3">
          <p className="mb-2 text-sm font-semibold text-amber-100">
            Pass code is set
          </p>
          <p className="mb-2 text-xs text-amber-200/80">
            Share the pass code separately from the QR/link for real protection.
          </p>
          <button
            onClick={copyPass}
            className="neo-button-secondary w-full px-4 py-2 text-sm text-amber-50"
          >
            Copy Pass Code
          </button>
        </div>
      )}

      {!standalone && (
        <button
          onClick={onClose}
          className="mt-3 w-full text-sm text-slate-400 hover:text-white"
        >
          Close
        </button>
      )}
    </div>
  )

  if (standalone) return content

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 px-4 backdrop-blur-sm">
      {content}
    </div>
  )
}