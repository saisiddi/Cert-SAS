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
      className="neon-btn-secondary text-xs"
    >
      Log out
    </button>
  )
}
