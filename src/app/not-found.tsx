import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="dots-bg relative flex min-h-screen flex-col bg-paper">
      <header className="relative z-10 border-b-2 border-black bg-brand">
        <div className="mx-auto flex h-20 max-w-6xl items-center px-6">
          <Link href="/" className="font-display text-2xl font-extrabold tracking-tighter">
            CertSaS
          </Link>
        </div>
      </header>
      <main className="relative flex flex-1 flex-col items-center justify-center px-4 text-center">
        <span className="badge mb-5 bg-danger text-white">Error 404</span>
        <h1 className="font-display text-6xl font-extrabold tracking-tighter sm:text-8xl">
          <span className="text-outline">Lost?</span>
        </h1>
        <p className="mb-8 mt-4 max-w-sm font-sans text-base font-medium text-mute">
          The page you&apos;re looking for doesn&apos;t exist or was moved.
        </p>
        <Link href="/" className="btn-primary px-8 py-3 text-xs">
          GO HOME
        </Link>
      </main>
    </div>
  )
}
