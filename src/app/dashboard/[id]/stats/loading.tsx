export default function StatsLoading() {
  return (
    <div className="dots-bg relative flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b-2 border-black bg-brand">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <span className="btn-secondary btn-sm pointer-events-none opacity-60">← Dashboard</span>
          <div className="flex items-center gap-2">
            <span className="btn-secondary btn-sm pointer-events-none opacity-60">Edit</span>
            <span className="btn-secondary btn-sm pointer-events-none opacity-60">LOG OUT</span>
          </div>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-10 space-y-3">
          <div className="h-6 w-24 animate-pulse rounded-full bg-smoke" />
          <div className="h-10 w-80 animate-pulse rounded-brut bg-smoke" />
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div className="space-y-6">
            <div className="card-pop h-40 animate-pulse bg-smoke" />
            <div className="card-pop h-64 animate-pulse bg-smoke" />
          </div>
          <div className="card-pop h-80 animate-pulse bg-smoke" />
        </div>
      </main>
    </div>
  )
}
