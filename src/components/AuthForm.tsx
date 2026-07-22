"use client"

import { useRouter } from 'next/navigation'
import { useState } from 'react'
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
    } else if (mode === 'login') {
      router.push('/dashboard')
      router.refresh()
    } else {
      router.push('/login?message=Check+your+email+to+confirm+your+account')
      router.refresh()
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4">
      <div className="neon-card-accent w-full max-w-sm p-8">
        <div className="mb-8 text-center">
          <div className="mb-2 inline-block border-2 border-neon-green/50 px-3 py-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-green">
              {mode === 'login' ? 'AUTHENTICATION' : 'REGISTRATION'}
            </span>
          </div>
          <h1 className="text-2xl font-bold text-white">
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h1>
          <p className="mt-1 text-sm text-neon-muted">
            {mode === 'login' ? 'Log in to your CertSaS workspace' : 'Start generating certificates'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {mode === 'signup' && (
            <div>
              <label htmlFor="name" className="neon-label">
                Name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                required
                className="neon-input"
                placeholder="Your name"
              />
            </div>
          )}

          <div>
            <label htmlFor="email" className="neon-label">
              Email
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              className="neon-input"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="neon-label">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              minLength={6}
              className="neon-input"
              placeholder="Min. 6 characters"
            />
          </div>

          {error && (
            <div className="border-2 border-neon-danger/40 bg-neon-danger/5 p-3">
              <p className="text-sm text-neon-danger font-mono">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="neon-btn-primary w-full py-3 text-xs"
          >
            {loading ? 'PLEASE WAIT...' : mode === 'login' ? 'LOG IN' : 'SIGN UP'}
          </button>
        </form>

        <div className="mt-6 border-t-2 border-neon-border pt-4 text-center">
          <p className="text-sm text-neon-muted">
            {mode === 'login' ? (
              <>
                No account?{' '}
                <a href="/signup" className="font-bold text-neon-cyan hover:underline">
                  Sign up
                </a>
              </>
            ) : (
              <>
                Already have one?{' '}
                <a href="/login" className="font-bold text-neon-cyan hover:underline">
                  Log in
                </a>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  )
}
