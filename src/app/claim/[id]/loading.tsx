export default function ClaimLoading() {
  return (
    <div className="dots-bg relative flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b-2 border-black bg-brand">
        <div className="mx-auto flex h-20 max-w-6xl items-center px-6">
          <span className="font-display text-2xl font-extrabold tracking-tighter">CertSaS</span>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="mb-10 space-y-3 text-center">
          <div className="mx-auto h-10 w-72 animate-pulse rounded-brut bg-smoke" />
          <div className="mx-auto h-4 w-48 animate-pulse rounded bg-smoke" />
        </div>
        <div className="card-pop mx-auto w-full max-w-[640px] animate-pulse bg-smoke" style={{ aspectRatio: '3 / 2' }} />
        <div className="mx-auto mt-8 w-full max-w-md space-y-3">
          <div className="h-12 w-full animate-pulse rounded-brut bg-smoke" />
          <div className="h-12 w-full animate-pulse rounded-brut bg-smoke" />
        </div>
      </main>
    </div>
  )
}
