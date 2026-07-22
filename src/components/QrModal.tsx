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
    <div className="w-full rounded-lg border bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-bold">
          {standalone ? 'Share' : 'Certificate Published!'}
        </h2>
        {!standalone && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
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
          className="w-full rounded-md bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
        >
          Download QR Code
        </button>
        <button
          onClick={copyLink}
          className="w-full rounded-md border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
        >
          Copy Link
        </button>
      </div>

      {passcode && (
        <div className="mt-4 rounded-md bg-yellow-50 p-3">
          <p className="mb-2 text-sm font-medium text-yellow-800">
            Pass code is set
          </p>
          <p className="mb-2 text-xs text-yellow-700">
            Share the pass code separately from the QR/link for real protection.
          </p>
          <button
            onClick={copyPass}
            className="w-full rounded-md border border-yellow-300 px-4 py-2 text-sm text-yellow-800 hover:bg-yellow-100"
          >
            Copy Pass Code
          </button>
        </div>
      )}

      {!standalone && (
        <button
          onClick={onClose}
          className="mt-3 w-full text-sm text-gray-500 hover:text-gray-700"
        >
          Close
        </button>
      )}
    </div>
  )

  if (standalone) return content

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      {content}
    </div>
  )
}