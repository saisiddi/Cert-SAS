import Link from 'next/link'

export default function ClaimNotFound() {
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b-2 border-neon-border px-6 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight text-neon-green">
          CertSaS
        </Link>
      </header>
      <main className="flex flex-1 flex-col items-center justify-center px-4 text-center min-h-[70vh]">
        <div className="mb-4 inline-block border-2 border-neon-border px-4 py-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-muted font-mono">
            404
          </span>
        </div>
        <h1 className="mb-3 text-4xl font-bold text-white">
          Certificate not available
        </h1>
        <p className="mb-8 text-base text-neon-muted">
          This certificate doesn&apos;t exist or is no longer available.
        </p>
        <Link
          href="/"
          className="neon-btn-primary px-8 py-3 text-xs"
        >
          GO HOME
        </Link>
      </main>
    </div>
  )
}
