import Link from 'next/link'

export default function Home() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-6 py-6 lg:px-8">
        <header className="flex items-center justify-between border-b border-white/10 pb-5">
          <div>
            <p className="neo-kicker">Certificate lab</p>
            <span className="mt-2 block text-xl font-black tracking-[0.22em] text-white">
              CertSaS
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="neo-button-secondary px-4 py-2 text-sm">
              Log in
            </Link>
            <Link href="/signup" className="neo-button-primary px-4 py-2 text-sm">
              Sign up
            </Link>
          </div>
        </header>

        <main className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-[1.08fr_0.92fr] lg:py-16">
          <section className="space-y-8">
            <div className="neo-chip">Neon Brutalism interface system</div>
            <div className="space-y-5">
              <p className="neo-kicker">Designed for certificate workflows</p>
              <h1 className="max-w-3xl text-5xl font-black leading-[0.95] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Build, publish, and claim certificates with a lab-console feel.
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">
                Upload a template, place the recipient field, generate a QR code, and hand out downloads from a UI that feels engineered instead of templated.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link href="/signup" className="neo-button-primary px-6 py-3 text-base">
                Get started free
              </Link>
              <Link href="/login" className="neo-button-secondary px-6 py-3 text-base">
                Log in
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="neo-stat">
                <p className="neo-kicker mb-2 text-[0.64rem]">Flow</p>
                <p className="text-2xl font-black text-white">3 steps</p>
                <p className="mt-1 text-sm text-slate-400">Upload, place, publish.</p>
              </div>
              <div className="neo-stat">
                <p className="neo-kicker mb-2 text-[0.64rem]">Claiming</p>
                <p className="text-2xl font-black text-white">QR first</p>
                <p className="mt-1 text-sm text-slate-400">Fast scan-to-download access.</p>
              </div>
              <div className="neo-stat">
                <p className="neo-kicker mb-2 text-[0.64rem]">Theme</p>
                <p className="text-2xl font-black text-white">Neon Brutal</p>
                <p className="mt-1 text-sm text-slate-400">Sharp, high contrast, unmistakable.</p>
              </div>
            </div>
          </section>

          <aside className="relative">
            <div className="absolute -left-6 top-8 h-32 w-32 rounded-full bg-cyan-400/20 blur-3xl" />
            <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-fuchsia-500/20 blur-3xl" />
            <div className="neo-panel-strong relative overflow-hidden rounded-[2rem] p-5 sm:p-6">
              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />
              <div className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-cyan-300 via-fuchsia-400 to-lime-300" />
              <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(0,245,255,0.06),transparent_34%,rgba(255,79,216,0.06)_68%,transparent)]" />

              <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="neo-kicker">Live surface</p>
                    <h2 className="mt-2 text-2xl font-black text-white">Certificate command deck</h2>
                  </div>
                  <span className="rounded-full border border-lime-300/30 bg-lime-300/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.18em] text-lime-200">
                    Online
                  </span>
                </div>

                <div className="overflow-hidden rounded-[1.5rem] border border-cyan-400/20 bg-slate-950/80 p-4 shadow-[0_20px_60px_rgba(0,0,0,0.45)]">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 text-xs uppercase tracking-[0.24em] text-slate-400">
                    <span>Template preview</span>
                    <span>QR ready</span>
                  </div>
                  <div className="mt-4 rounded-[1.25rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(0,245,255,0.16),transparent_32%),linear-gradient(180deg,#08101d,#050816)] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.26em] text-cyan-200/80">Verified issue</p>
                        <p className="mt-2 text-3xl font-black tracking-tight text-white">Neon Brutalism</p>
                      </div>
                      <div className="rounded-2xl border border-fuchsia-400/30 bg-fuchsia-400/10 px-3 py-2 text-right">
                        <p className="text-[0.65rem] uppercase tracking-[0.24em] text-fuchsia-200/80">Status</p>
                        <p className="mt-1 font-mono text-sm text-fuchsia-100">Published</p>
                      </div>
                    </div>

                    <div className="mt-6 grid gap-3 sm:grid-cols-2">
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Recipient field</p>
                        <p className="mt-2 text-sm text-slate-200">Centered, high-contrast, and ready for export.</p>
                      </div>
                      <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                        <p className="text-xs uppercase tracking-[0.22em] text-slate-400">Distribution</p>
                        <p className="mt-2 text-sm text-slate-200">Scan, claim, download, and log the claim.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </main>

        <footer className="border-t border-white/10 py-4 text-center text-sm text-slate-500">
          CertSaS keeps the workflow tight, the visuals sharp, and the claim path obvious.
        </footer>
      </div>
    </div>
  )
}
