"use client"

import { Suspense, useEffect, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import AuthShell from '@/components/AuthShell'
import { requestPasswordReset, signOut } from '@/lib/actions'

function ResetPasswordContent() {
  const searchParams = useSearchParams()
  const hasCode = Boolean(searchParams.get('code'))

  const [mode, setMode] = useState<'request' | 'set' | 'done'>(hasCode ? 'set' : 'request')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  // The recovery link lands with ?code=...; the Supabase client exchanges it
  // for a recovery session automatically, then fires PASSWORD_RECOVERY.
  useEffect(() => {
    if (!hasCode) return
    const supabase = createClient()
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setMode('set')
    })
    return () => sub.subscription.unsubscribe()
  }, [hasCode])

  async function handleRequest(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    const fd = new FormData()
    fd.set('email', email)
    const result = await requestPasswordReset(fd)
    setBusy(false)
    if (result.error) {
      setError(result.error)
      return
    }
    setMode('done')
  }

  async function handleSet(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    if (password !== confirm) {
      setError('Passwords do not match')
      return
    }
    setBusy(true)
    const supabase = createClient()
    const { error: updateError } = await supabase.auth.updateUser({ password })
    if (updateError) {
      setError(updateError.message)
      setBusy(false)
      return
    }
    await signOut()
    setBusy(false)
    setMode('done')
    setInfo('Password updated. Log in with your new password.')
  }

  return (
      <div className="card-pop w-full max-w-sm p-8">
        <div className="mb-8 text-center">
          <span className="badge mb-4 bg-brand">Account recovery</span>
          <h1 className="font-display text-3xl font-extrabold tracking-tighter">
            Reset your password
          </h1>
        </div>

      {mode === 'request' && (
        <form onSubmit={handleRequest} className="space-y-5">
          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              placeholder="you@example.com"
            />
          </div>
          {error && (
            <div className="border-2 border-danger/40 bg-danger/5 p-3">
              <p className="font-sans text-sm font-bold text-danger">{error}</p>
            </div>
          )}
          <button type="submit" disabled={busy} className="btn-primary w-full py-3 text-xs">
            {busy ? 'SENDING…' : 'SEND RESET LINK'}
          </button>
          <p className="text-center font-sans text-xs font-medium leading-relaxed text-mute">
            We&apos;ll email you a link to set a new password.
          </p>
        </form>
      )}

      {mode === 'set' && (
        <form onSubmit={handleSet} className="space-y-5">
          <div>
            <label htmlFor="new-password" className="label">
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input"
              placeholder="Min. 6 characters"
            />
          </div>
          <div>
            <label htmlFor="confirm-password" className="label">
              Confirm Password
            </label>
            <input
              id="confirm-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="input"
              placeholder="Repeat it"
            />
          </div>
          {error && (
            <div className="border-2 border-danger/40 bg-danger/5 p-3">
              <p className="font-sans text-sm font-bold text-danger">{error}</p>
            </div>
          )}
          <button type="submit" disabled={busy} className="btn-primary w-full py-3 text-xs">
            {busy ? 'SAVING…' : 'SET NEW PASSWORD'}
          </button>
        </form>
      )}

      {mode === 'done' && (
        <div className="space-y-5 text-center">
          <div className="border-2 border-brand/40 bg-brand/5 p-4">
            <p className="font-sans text-sm font-bold leading-relaxed text-ink">
              {info || 'If an account exists for that email, a reset link is on its way. Check your inbox.'}
            </p>
          </div>
          <Link href="/login" className="btn-primary w-full py-3 text-xs">
            GO TO LOG IN
          </Link>
        </div>
      )}

      <div className="mt-6 border-t-2 border-ink pt-4 text-center">
        <Link href="/login" className="text-sm font-bold text-ink underline decoration-2 underline-offset-2 hover:text-mute">
          ← Back to log in
        </Link>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <div className="flex w-full justify-center px-4">
        <Suspense fallback={<div className="card-pop h-96 w-full max-w-sm animate-pulse" />}>
          <ResetPasswordContent />
        </Suspense>
      </div>
    </AuthShell>
  )
}
