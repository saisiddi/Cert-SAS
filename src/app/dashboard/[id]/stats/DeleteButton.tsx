"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { deleteCertificate } from '@/lib/actions'

interface DeleteButtonProps {
  certificateId: string
}

export default function DeleteButton({ certificateId }: DeleteButtonProps) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    const result = await deleteCertificate(certificateId)
    if (!result.error) {
      router.push('/dashboard')
      router.refresh()
    }
    setDeleting(false)
  }

  return (
    <div className="neon-card border-2 border-neon-danger/30 p-5">
      <div className="mb-1">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-danger font-mono">
          DANGER ZONE
        </span>
      </div>
      <p className="mb-4 text-xs text-neon-muted leading-relaxed">
        Delete this certificate and all its claims. This cannot be undone.
      </p>
      {confirming ? (
        <div className="flex gap-2">
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="neon-btn-danger flex-1 text-xs"
          >
            {deleting ? 'DELETING...' : 'CONFIRM DELETE'}
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="neon-btn-secondary flex-1 text-xs"
          >
            CANCEL
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          className="neon-btn-danger w-full text-xs"
        >
          DELETE CERTIFICATE
        </button>
      )}
    </div>
  )
}
