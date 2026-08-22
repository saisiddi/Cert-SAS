import Link from 'next/link'
import type { ReactNode } from 'react'

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3">
      <span className="flex h-10 w-10 items-center justify-center rounded-brut border-2 border-black bg-black">
        <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-brand" aria-hidden="true">
          <path d="M13 2L4.5 13.5H11L9.5 22 19.5 9.5H13L13 2z" />
        </svg>
      </span>
      <span className={`font-display text-2xl font-extrabold tracking-tighter ${dark ? 'text-white' : ''}`}>
        CertSaS
      </span>
    </Link>
  )
}

export default function AuthShell({
  children,
  message,
}: {
  children: ReactNode
  message?: string
}) {
  return (
    <div className="dots-bg relative flex min-h-screen flex-col bg-paper">
      <header className="relative z-10 border-b-2 border-black bg-brand">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
          <Logo />
          <Link href="/" className="btn-secondary btn-sm">
            Back home
          </Link>
        </div>
      </header>

      {message && (
        <div className="relative z-10 mx-auto mt-8 w-full max-w-md px-4">
          <div className="border-2 border-black bg-white p-4 shadow-brut">
            <p className="text-center font-sans text-sm font-bold">{message}</p>
          </div>
        </div>
      )}

      <main className="relative z-10 flex flex-1 items-center justify-center px-4 py-12">
        {children}
      </main>
    </div>
  )
}
