"use client"

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import Link from 'next/link'
import { signIn, signUp } from '@/lib/actions'

interface AuthFormProps {
  mode: 'login' | 'signup'
}

export default function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter()
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setLoading(true)

    const form = e.currentTarget
    const formData = new FormData(form)

    const action = mode === 'login' ? signIn : signUp
    const result = await action(formData)

    if (result.error) {
      setError(result.error)
      setLoading(false)
      return
    }

    if (mode === 'login') {
      router.push('/dashboard')
      router.refresh()
      return
    }

    // signUp: if the project skips email confirmation a session exists
    // already, otherwise ask them to confirm first.
    if ((result as any).needsConfirmation === false) {
      router.push('/dashboard')
      router.refresh()
    } else {
      router.push('/login?message=' + encodeURIComponent('Check your email to confirm your account, then log in.'))
      router.refresh()
    }
  }

  return (
    <div className="flex w-full flex-col items-center px-4 py-10">
      <div className="card-pop w-full max-w-sm p-8">
        <div className="mb-8 text-center">
          <span className="badge mb-4 bg-brand">
            {mode === 'login' ? 'Welcome back' : 'Join CertSaS'}
          </span>
          <h1 className="font-display text-3xl font-extrabold tracking-tighter">
            {mode === 'login' ? 'Log in to your workspace' : 'Create your account'}
          </h1>
          <p className="mt-1 text-sm text-mute">
            {mode === 'login'
              ? 'Pick up right where you left off.'
              : 'Start generating certificates in minutes.'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'signup' && (
            <div>
              <label htmlFor="name" className="label">
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                autoComplete="name"
                className="input"
                placeholder="Your name"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="label">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="input"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <label htmlFor="password" className="label">
                Password
              </label>
              {mode === 'login' && (
                <Link
                  href="/reset-password"
                  className="mb-1.5 text-[11px] font-bold text-ink underline decoration-2 underline-offset-2 hover:text-mute"
                >
                  Forgot password?
                </Link>
              )}
            </div>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              className="input"
              placeholder="Min. 6 characters"
            />
          </div>

          {error && (
            <div className="border-2 border-danger/40 bg-danger/5 p-3">
              <p className="font-sans text-sm font-bold text-danger">{error}</p>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-xs">
            {loading ? 'PLEASE WAIT…' : mode === 'login' ? 'LOG IN' : 'SIGN UP'}
          </button>
        </form>

        <div className="mt-6 border-t-2 border-ink pt-4 text-center">
          <p className="text-sm text-mute">
            {mode === 'login' ? (
              <>
                No account?{' '}
                <Link href="/signup" className="font-bold text-ink underline decoration-2 underline-offset-2 hover:text-mute">
                  Sign up
                </Link>
              </>
            ) : (
              <>
                Already have one?{' '}
                <Link href="/login" className="font-bold text-ink underline decoration-2 underline-offset-2 hover:text-mute">
                  Log in
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
