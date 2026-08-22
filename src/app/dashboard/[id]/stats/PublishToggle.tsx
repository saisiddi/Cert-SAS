"use client"

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { publishCertificate, unpublishCertificate } from '@/lib/actions'

interface PublishToggleProps {
  certificateId: string
  status: 'draft' | 'published'
}

export default function PublishToggle({ certificateId, status }: PublishToggleProps) {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const published = status === 'published'

  async function handleToggle() {
    setBusy(true)
    const result = published
      ? await unpublishCertificate(certificateId)
      : await publishCertificate(certificateId)
    setBusy(false)
    if (!result.error) router.refresh()
  }

  return (
    <button
      onClick={handleToggle}
      disabled={busy}
      className={`w-full text-xs ${published ? 'btn-danger' : 'btn-primary'}`}
    >
      {busy ? 'WORKING…' : published ? 'UNPUBLISH' : 'PUBLISH'}
    </button>
  )
}
