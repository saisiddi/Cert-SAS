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
    <div className="relative px-6 py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl gap-8 lg:grid-cols-[1fr_440px] lg:items-center">
        <section className="space-y-6">
          <div className="neo-chip">Secure access</div>
          <div className="space-y-4">
            <p className="neo-kicker">{mode === 'login' ? 'Welcome back' : 'Create an account'}</p>
            <h1 className="max-w-2xl text-4xl font-black leading-[0.95] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {mode === 'login'
                ? 'Log in and keep the certificate line moving.'
                : 'Open a workspace built for sharp certificate delivery.'}
            </h1>
            <p className="max-w-xl text-base leading-7 text-slate-300 sm:text-lg">
              {mode === 'login'
                ? 'Use the same dashboard, editor, QR tools, and claim metrics in a UI tuned for speed and clarity.'
                : 'Build certificates, publish them with QR access, and keep the delivery path obvious for every recipient.'}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="neo-stat">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Tone</p>
              <p className="mt-2 text-lg font-black text-white">Neon Brutal</p>
            </div>
            <div className="neo-stat">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Access</p>
              <p className="mt-2 text-lg font-black text-white">
                {mode === 'login' ? 'Quick sign in' : 'Quick sign up'}
              </p>
            </div>
            <div className="neo-stat">
              <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Outcome</p>
              <p className="mt-2 text-lg font-black text-white">Ready to ship</p>
            </div>
          </div>
        </section>

        <div className="neo-panel-strong rounded-[2rem] p-6 shadow-[0_24px_90px_rgba(0,0,0,0.62)] sm:p-8">
          <div className="mb-6 flex items-center justify-between gap-4">
            <div>
              <p className="neo-kicker">Account access</p>
              <h2 className="mt-2 text-2xl font-black text-white">
                {mode === 'login' ? 'Log in' : 'Sign up'}
              </h2>
            </div>
            <div className="rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-cyan-100">
              Secure
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label htmlFor="name" className="neo-label mb-2">
                  Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  required
                  className="neo-input"
                />
              </div>
            )}

            <div>
              <label htmlFor="email" className="neo-label mb-2">
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                className="neo-input"
              />
            </div>

            <div>
              <label htmlFor="password" className="neo-label mb-2">
                Password
              </label>
              <input
                id="password"
                name="password"
                type="password"
                required
                minLength={6}
                className="neo-input"
              />
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-100">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="neo-button-primary w-full px-4 py-3"
            >
              {loading ? 'Please wait...' : mode === 'login' ? 'Log in' : 'Sign up'}
            </button>
          </form>

          <p className="mt-5 text-center text-sm text-slate-400">
            {mode === 'login' ? (
              <>
                Don&apos;t have an account?{' '}
                <a href="/signup" className="font-semibold text-cyan-200 hover:text-cyan-100">
                  Sign up
                </a>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <a href="/login" className="font-semibold text-cyan-200 hover:text-cyan-100">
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
