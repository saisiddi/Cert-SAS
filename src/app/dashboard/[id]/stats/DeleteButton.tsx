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
    <div className="neo-panel rounded-[1.5rem] p-4">
      <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-rose-200">Danger Zone</h3>
      <p className="mb-3 text-xs text-slate-400">
        Delete this certificate and all its claims. This cannot be undone.
      </p>
      {confirming ? (
        <div className="flex gap-2">
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="neo-button-danger px-3 py-1.5 text-xs disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Confirm delete'}
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="neo-button-secondary px-3 py-1.5 text-xs"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          className="neo-button-danger px-3 py-1.5 text-xs"
        >
          Delete certificate
        </button>
      )}
    </div>
  )
}