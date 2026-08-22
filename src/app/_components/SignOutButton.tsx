"use client"

import { useRouter } from 'next/navigation'
import { signOut } from '@/lib/actions'

export default function SignOutButton() {
  const router = useRouter()

  async function handleSignOut() {
    await signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <button
      onClick={handleSignOut}
      className="btn-secondary btn-sm"
    >
      LOG OUT
    </button>
  )
}
