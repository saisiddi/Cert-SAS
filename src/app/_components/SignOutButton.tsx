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
      className="neo-button-secondary px-3 py-1.5 text-sm"
    >
      Log out
    </button>
  )
}
