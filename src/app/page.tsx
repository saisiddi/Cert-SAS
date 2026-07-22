import Link from 'next/link'

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between border-b-2 border-neon-border px-6 py-4">
        <Link href="/" className="text-lg font-bold tracking-tight text-neon-green">
          CertSaS
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/login"
            className="neon-btn-secondary text-xs"
          >
            Log in
          </Link>
          <Link
            href="/signup"
            className="neon-btn-primary text-xs"
          >
            Sign up
          </Link>
        </div>
      </header>

      <main className="flex flex-1 flex-col items-center justify-center px-6 text-center">
        <div className="inline-block border-2 border-neon-border px-3 py-1 mb-6">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-muted">
            Certificate Generator as a Service
          </span>
        </div>

        <h1 className="max-w-3xl text-5xl font-bold tracking-tight sm:text-7xl leading-[1.05]">
          <span className="text-white">Create &amp; share</span>{' '}
          <span className="text-neon-green">certificates</span>{' '}
          <span className="text-white">in seconds</span>
        </h1>

        <p className="mt-6 max-w-xl text-base text-neon-muted leading-relaxed">
          Upload your template, place a name field, and get a QR code.
          Anyone who scans it downloads their personalized certificate instantly — no login required.
        </p>

        <div className="mt-10 flex flex-col sm:flex-row gap-4">
          <Link
            href="/signup"
            className="neon-btn-primary px-8 py-3 text-sm"
          >
            Get started free
          </Link>
          <Link
            href="/login"
            className="neon-btn-secondary px-8 py-3 text-sm"
          >
            Log in
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto">
          {[
            { label: 'Upload', desc: 'Your template' },
            { label: 'Place', desc: 'Name field' },
            { label: 'Share', desc: 'QR code' },
          ].map((step, i) => (
            <div key={step.label} className="text-center">
              <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center border-2 border-neon-green/50 text-neon-green text-xs font-bold">
                {String(i + 1).padStart(2, '0')}
              </div>
              <div className="text-sm font-bold text-white">{step.label}</div>
              <div className="text-[11px] text-neon-muted">{step.desc}</div>
            </div>
          ))}
        </div>
      </main>

      <footer className="border-t-2 border-neon-border px-6 py-4 text-center">
        <span className="text-[11px] font-mono text-neon-muted">
          CERT_SAS v1.0 // {new Date().getFullYear()} // Created by Kalmadi Saisiddi // 143saisiddi@gmail.com
        </span>
      </footer>
    </div>
  )
}
