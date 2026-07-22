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
    <div className="rounded-lg border border-red-200 bg-white p-4 shadow-sm">
      <h3 className="text-sm font-semibold text-red-700">Danger Zone</h3>
      <p className="mb-3 text-xs text-gray-500">
        Delete this certificate and all its claims. This cannot be undone.
      </p>
      {confirming ? (
        <div className="flex gap-2">
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-md bg-red-600 px-3 py-1.5 text-xs text-white hover:bg-red-700 disabled:opacity-50"
          >
            {deleting ? 'Deleting...' : 'Confirm delete'}
          </button>
          <button
            onClick={() => setConfirming(false)}
            className="rounded-md border border-gray-300 px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-50"
          >
            Cancel
          </button>
        </div>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          className="rounded-md border border-red-300 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50"
        >
          Delete certificate
        </button>
      )}
    </div>
  )
}