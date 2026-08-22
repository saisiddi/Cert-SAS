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
    <div className="card border-danger p-5 shadow-brut-xs">
      <div className="mb-1">
        <span className="badge bg-danger text-white">Danger zone</span>
      </div>
      <p className="mb-4 font-sans text-xs font-medium leading-relaxed text-mute">
        Delete this certificate and all its claims. This cannot be undone.
      </p>
      {confirming ? (
        <div className="flex gap-2">
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="btn-danger flex-1 text-xs"
          >
            {deleting ? 'DELETING...' : 'CONFIRM DELETE'}
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="btn-secondary flex-1 text-xs"
          >
            CANCEL
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          className="btn-danger w-full text-xs"
        >
          DELETE CERTIFICATE
        </button>
      )}
    </div>
  )
}
