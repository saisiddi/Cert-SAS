export default function DashboardLoading() {
  return (
    <div className="dots-bg relative flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b-2 border-black bg-brand">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
          <span className="font-display text-2xl font-extrabold tracking-tighter">CertSaS</span>
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="btn-primary btn-sm pointer-events-none opacity-60">+ New</span>
            <span className="btn-secondary btn-sm pointer-events-none opacity-60">LOG OUT</span>
          </div>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div className="h-12 w-72 animate-pulse rounded-brut bg-smoke" />
          <div className="flex gap-2">
            <div className="h-6 w-20 animate-pulse rounded-full bg-smoke" />
            <div className="h-6 w-24 animate-pulse rounded-full bg-smoke" />
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="card overflow-hidden shadow-brutal">
              <div className="aspect-[3/2] animate-pulse bg-smoke" />
              <div className="space-y-2 p-4">
                <div className="h-4 w-3/4 animate-pulse rounded bg-smoke" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-smoke" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
