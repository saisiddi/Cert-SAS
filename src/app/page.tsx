import Link from 'next/link'

/* ---------------------------------- data --------------------------------- */

const MARQUEE_ITEMS = [
  'PDF & JPG Export',
  'QR Code Sharing',
  'Live Name Preview',
  'Pass Protection',
  'Drag & Drop Editor',
  'No Login For Recipients',
  'Claims Tracking',
]

const PROBLEMS = [
  'Designing each certificate by hand for every single person',
  'Emailing files back and forth, losing track of who got what',
  'Sharing editable templates that anyone can misuse',
]

const SOLUTIONS = [
  'Upload one template — every recipient personalizes their own',
  'One QR code or link serves unlimited people',
  'Optional pass codes gate downloads to your audience only',
]

const FEATURES = [
  {
    title: 'Visual Editor',
    desc: 'Upload any PNG/JPG template and drag the name field exactly where it belongs.',
    icon: (
      <path d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
    ),
  },
  {
    title: 'Live Preview',
    desc: 'Recipients watch their name render onto the certificate as they type.',
    icon: <path d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />,
  },
  {
    title: 'QR Sharing',
    desc: 'Publish once, share a QR code or link anywhere — print, chat, or screen.',
    icon: (
      <>
        <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4z" />
        <path d="M14 14h3v3h-3zM20 14v6h-3v-3h3z" />
      </>
    ),
  },
  {
    title: 'Pass Protection',
    desc: 'Require a secret code before downloads — perfect for closed events.',
    icon: (
      <>
        <rect x="5" y="11" width="14" height="10" rx="2" />
        <path d="M8 11V7a4 4 0 118 0v4" />
      </>
    ),
  },
  {
    title: 'Instant Downloads',
    desc: 'Pixel-perfect PDF and high-quality JPG generated entirely in the browser.',
    icon: <path d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2M7 10l5 5 5-5M12 15V3" />,
  },
  {
    title: 'Claims Tracking',
    desc: 'See exactly who claimed their certificate and when, right from your dashboard.',
    icon: <path d="M9 17v-6m4 6V7m4 10v-4M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2z" />,
  },
]

const HOW_IT_WORKS = [
  {
    n: '1',
    ring: '#b7c6c2',
    title: 'Upload & Place',
    desc: 'Add your certificate template, drag the name field into position, pick fonts and colors.',
  },
  {
    n: '2',
    ring: '#ffe17c',
    title: 'Publish & Share',
    desc: 'Hit publish and get a QR code plus link. Optionally lock it behind a pass code.',
  },
  {
    n: '3',
    ring: '#ffffff',
    title: 'They Claim It',
    desc: 'Recipients scan, type their name, and download a personalized PDF or JPG instantly.',
  },
]

const USE_CASES = [
  {
    badge: 'HR & Corporate',
    color: 'bg-sage',
    shadow: '',
    title: 'Onboarding, training & awards',
    points: ['Workshop completion certificates', 'Employee recognition programs', 'Bulk-friendly, zero design work'],
  },
  {
    badge: 'Educators',
    color: 'bg-brand',
    shadow: 'shadow-brutal-lg',
    title: 'Courses, clubs & competitions',
    points: ['Course completion certificates', 'Science fairs & olympiads', 'Students download their own'],
  },
  {
    badge: 'Event Organizers',
    color: 'bg-coal text-white',
    shadow: '',
    title: 'Events, webinars & communities',
    points: ['Participation certificates at scale', 'Pass code gates the guest list', 'No app or account needed'],
  },
]

const FAQS = [
  {
    q: 'Do recipients need an account?',
    a: 'Never. They scan the QR code or open the link, type their name, and download. That is the whole flow.',
  },
  {
    q: 'What image formats work as templates?',
    a: 'PNG and JPG up to high resolutions. The editor scales them responsively and positions are saved as percentages, so any size works.',
  },
  {
    q: 'How does pass protection work?',
    a: 'Set a pass code when editing your certificate. Recipients must enter it before the download buttons unlock — wrong attempts are rate-limited.',
  },
  {
    q: 'Can I unpublish or delete a certificate?',
    a: 'Yes. Unpublish instantly hides the claim page; deleting removes the certificate along with its claims history.',
  },
]

/* --------------------------------- icons --------------------------------- */

function BoltIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M13 2L4.5 13.5H11L9.5 22 19.5 9.5H13L13 2z" />
    </svg>
  )
}

function FeatureIcon({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-5 inline-flex h-16 w-16 items-center justify-center rounded-brut border-2 border-black bg-sage transition-colors duration-200 group-hover:bg-brand">
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="#000"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-7 w-7"
        aria-hidden="true"
      >
        {children}
      </svg>
    </div>
  )
}

function Check() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="mt-1 h-4 w-4 shrink-0" aria-hidden="true">
      <path d="M5 13l4 4L19 7" />
    </svg>
  )
}

function Cross() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="mt-1 h-4 w-4 shrink-0" aria-hidden="true">
      <path d="M6 18L18 6M6 6l12 12" />
    </svg>
  )
}

/* ------------------------------ browser mock ----------------------------- */

function BrowserMockup() {
  return (
    <div className="card overflow-hidden rounded-brut shadow-brutal-xl">
      {/* window chrome */}
      <div className="flex items-center gap-2 border-b-2 border-black bg-black px-4 py-3">
        <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
        <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
        <span className="h-3 w-3 rounded-full bg-[#28c840]" />
        <span className="ml-3 hidden rounded-sm bg-coal-soft px-3 py-0.5 font-sans text-[10px] tracking-wide text-white/60 sm:block">
          certsas.app/dashboard
        </span>
      </div>
      {/* app body */}
      <div className="grid grid-cols-5 gap-0 bg-paper">
        {/* mini canvas */}
        <div className="col-span-3 space-y-3 border-r-2 border-black p-4 sm:p-5">
          <div className="rounded-brut border-2 border-black bg-[#fdf8e6] p-4 shadow-brut">
            <p className="text-center font-display text-[9px] font-bold uppercase tracking-[0.25em] text-black/50">
              Certificate of Participation
            </p>
            <div className="mx-auto my-3 h-px w-16 bg-brand-deep" />
            <p className="text-center font-display text-base font-extrabold tracking-tight sm:text-xl">
              Jane Doe
            </p>
            <div className="mx-auto mt-3 grid w-fit grid-cols-3 gap-1">
              {[...Array(6)].map((_, i) => (
                <span key={i} className={`h-1 w-8 ${i === 4 ? 'bg-brand' : 'bg-black/10'}`} />
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <span className="badge bg-black text-white">Save</span>
            <span className="badge bg-brand">Publish</span>
          </div>
        </div>
        {/* mini sidebar */}
        <div className="col-span-2 space-y-3 p-3 sm:p-4">
          <div className="rounded-brut border-2 border-black bg-sage p-3">
            <p className="font-sans text-[9px] font-bold uppercase tracking-widest text-black/60">Font</p>
            <p className="font-display text-xs font-bold">Cabinet Grotesk</p>
            <div className="mt-2 flex items-center gap-2">
              <div className="h-1.5 flex-1 rounded-full bg-black" />
              <span className="h-3.5 w-3.5 rounded-full border-2 border-black bg-brand" />
            </div>
          </div>
          <div className="rounded-brut border-2 border-black bg-white p-3 shadow-brut-xs">
            <p className="font-sans text-[9px] font-bold uppercase tracking-widest text-mute">Claims</p>
            {['Jane D.', 'Arun K.', 'Mei L.'].map((n, i) => (
              <div key={n} className="mt-1.5 flex items-center justify-between">
                <span className="font-sans text-[11px] font-medium">{n}</span>
                <span className={`h-2 w-2 rounded-full ${i < 2 ? 'bg-[#28c840]' : 'bg-brand'}`} />
              </div>
            ))}
          </div>
          <div className="flex items-center gap-2 rounded-brut border-2 border-dashed border-black/30 p-2">
            <BoltIcon className="h-3.5 w-3.5" />
            <span className="font-sans text-[9px] font-bold uppercase tracking-widest text-mute">Pass: ON</span>
          </div>
        </div>
      </div>
    </div>
  )
}

/* --------------------------------- page ---------------------------------- */

export default function Home() {
  return (
    <div className="min-h-screen bg-paper">
      {/* ------------------------------ nav ------------------------------ */}
      <header className="sticky top-0 z-40 border-b-2 border-black bg-brand">
        <nav className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-brut border-2 border-black bg-black">
              <BoltIcon className="h-5 w-5 text-brand" />
            </span>
            <span className="font-display text-2xl font-extrabold tracking-tighter">CertSaS</span>
          </Link>
          <div className="hidden items-center gap-7 font-sans text-sm font-bold md:flex">
            <a href="#features" className="hover:underline hover:decoration-2 hover:underline-offset-4">Features</a>
            <a href="#how" className="hover:underline hover:decoration-2 hover:underline-offset-4">How it works</a>
            <a href="#use-cases" className="hover:underline hover:decoration-2 hover:underline-offset-4">Use cases</a>
            <a href="#faq" className="hover:underline hover:decoration-2 hover:underline-offset-4">FAQ</a>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="hidden btn-secondary btn-sm sm:inline-flex">
              Log in
            </Link>
            <Link href="/signup" className="btn-primary btn-sm">
              Start free
            </Link>
          </div>
        </nav>
      </header>

      {/* ------------------------------ hero ------------------------------ */}
      <section className="dots-bg relative overflow-hidden border-b-2 border-black bg-brand">
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <span className="badge mb-6 bg-white">
              <BoltIcon className="h-3 w-3" />
              Certificates, minus the busywork
            </span>
            <h1 className="font-display text-5xl font-extrabold leading-[0.95] tracking-tighter sm:text-7xl">
              One template.
              <br />
              Infinite{' '}
              <span className="text-outline">certificates.</span>
            </h1>
            <p className="mt-6 max-w-md font-sans text-lg font-medium leading-relaxed">
              Upload a template, drop in a name field, publish. Everyone who scans
              your QR code types their name and downloads a personalized
              certificate instantly — no login required.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/signup" className="btn-primary px-8 py-4">
                Create your first certificate
              </Link>
              <a href="#how" className="btn-secondary px-8 py-4">
                See how it works
              </a>
            </div>
            <p className="mt-5 font-sans text-sm font-bold text-black/60">
              Free to start · No credit card · Recipients never sign up
            </p>
          </div>
          <BrowserMockup />
        </div>
      </section>

      {/* ---------------------------- marquee ----------------------------- */}
      <div className="overflow-hidden border-b-2 border-black bg-coal py-5">
        <div className="flex w-max animate-marquee whitespace-nowrap">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, i) => (
            <span
              key={i}
              className="flex items-center gap-8 pr-8 font-display text-xl font-bold tracking-tight text-sage/70"
            >
              {item}
              <span className="text-brand">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ------------------------- problem/solution ------------------------ */}
      <section className="bg-paper px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <h2 className="max-w-2xl font-display text-4xl font-extrabold tracking-tighter sm:text-5xl">
            Handing out certificates shouldn&apos;t feel like{' '}
            <span className="text-outline">homework.</span>
          </h2>
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            <div className="rounded-3xl border-2 border-dashed border-black/30 bg-smoke p-8 opacity-90">
              <span className="badge mb-6 border-black/30 bg-white text-mute">Without CertSaS</span>
              <ul className="space-y-5">
                {PROBLEMS.map((p) => (
                  <li key={p} className="flex gap-3 font-sans text-base font-medium text-mute">
                    <span className="text-danger"><Cross /></span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl border-2 border-black bg-brand p-8 shadow-brutal-lg">
              <span className="badge mb-6 bg-black text-white">With CertSaS</span>
              <ul className="space-y-5">
                {SOLUTIONS.map((s) => (
                  <li key={s} className="flex gap-3 font-sans text-base font-bold">
                    <Check />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* --------------------------- feature grid -------------------------- */}
      <section id="features" className="dots-bg relative border-y-2 border-black bg-brand px-6 py-20 lg:py-28">
        <div className="relative mx-auto max-w-6xl">
          <span className="badge mb-4 bg-white">Features</span>
          <h2 className="max-w-2xl font-display text-4xl font-extrabold tracking-tighter sm:text-5xl">
            Everything you need. Nothing you don&apos;t.
          </h2>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="group card p-6 shadow-brutal transition-transform duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-lg">
                <FeatureIcon>{f.icon}</FeatureIcon>
                <h3 className="font-display text-2xl font-extrabold tracking-tighter">{f.title}</h3>
                <p className="mt-2 font-sans text-sm font-medium leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------- how it works ------------------------- */}
      <section id="how" className="bg-coal px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <span className="badge mb-4 border-sage bg-transparent text-sage">How it works</span>
          <h2 className="max-w-2xl font-display text-4xl font-extrabold tracking-tighter text-white sm:text-5xl">
            Three steps. That&apos;s the whole product.
          </h2>
          <div className="relative mt-16 grid gap-12 md:grid-cols-3 md:gap-8">
            <div className="absolute left-0 right-0 top-12 hidden h-0.5 bg-coal-soft md:block" aria-hidden="true" />
            {HOW_IT_WORKS.map((step) => (
              <div key={step.n} className="relative">
                <div
                  className="relative z-10 flex h-24 w-24 items-center justify-center rounded-full border-4 bg-coal font-display text-4xl font-extrabold"
                  style={{ borderColor: step.ring, color: step.ring }}
                >
                  {step.n}
                </div>
                <h3 className="mt-6 font-display text-2xl font-extrabold tracking-tighter text-white">
                  {step.title}
                </h3>
                <p className="mt-2 max-w-xs font-sans text-sm font-medium leading-relaxed text-sage/80">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ----------------------------- use cases --------------------------- */}
      <section id="use-cases" className="bg-paper px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-6xl">
          <span className="badge mb-4 bg-sage">Who it&apos;s for</span>
          <h2 className="max-w-2xl font-display text-4xl font-extrabold tracking-tighter sm:text-5xl">
            Built for anyone who hands out proof.
          </h2>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {USE_CASES.map((u) => (
              <div key={u.badge} className={`card p-7 ${u.color} ${u.shadow}`}>
                <span className="badge mb-6 bg-white">{u.badge}</span>
                <h3 className="font-display text-2xl font-extrabold tracking-tighter">{u.title}</h3>
                <ul className="mt-5 space-y-3">
                  {u.points.map((pt) => (
                    <li key={pt} className="flex gap-2.5 font-sans text-sm font-bold">
                      <Check />
                      {pt}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* -------------------------------- faq ------------------------------ */}
      <section id="faq" className="border-y-2 border-black bg-sage px-6 py-20 lg:py-28">
        <div className="mx-auto max-w-4xl">
          <span className="badge mb-4 bg-white">FAQ</span>
          <h2 className="font-display text-4xl font-extrabold tracking-tighter sm:text-5xl">
            Fair questions.
          </h2>
          <div className="mt-12 space-y-6">
            {FAQS.map((f, i) => (
              <div
                key={f.q}
                className={`border-2 border-black bg-white p-6 ${
                  i % 2 === 0 ? 'rounded-bl-3xl rounded-tr-3xl' : 'rounded-br-3xl rounded-tl-3xl'
                }`}
              >
                <h3 className="font-display text-xl font-extrabold tracking-tighter">{f.q}</h3>
                <p className="mt-2 font-sans text-sm font-medium leading-relaxed text-mute">{f.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------ final CTA -------------------------- */}
      <section className="dots-bg relative border-b-2 border-black bg-brand px-6 py-24 text-center">
        <div className="relative mx-auto max-w-3xl">
          <h2 className="font-display text-5xl font-extrabold tracking-tighter sm:text-7xl">
            Your next certificate is{' '}
            <span className="text-outline">one upload away.</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md font-sans text-lg font-medium">
            Create an account, upload a template, publish. Under two minutes — promise.
          </p>
          <Link href="/signup" className="btn-primary mt-9 inline-flex px-10 py-4 text-base">
            Get started free
          </Link>
        </div>
      </section>

      {/* ------------------------------- footer ---------------------------- */}
      <footer className="bg-coal px-6 pb-10 pt-16 text-white">
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-brut border-2 border-white/70 bg-coal-soft">
                <BoltIcon className="h-5 w-5 text-brand" />
              </span>
              <span className="font-display text-2xl font-extrabold tracking-tighter">CertSaS</span>
            </div>
            <p className="mt-4 max-w-xs font-sans text-sm font-medium text-sage/70">
              Certificate generator as a service. Upload, place, publish, done.
            </p>
          </div>
          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-[0.15em] text-sage/60">Product</h4>
            <ul className="mt-4 space-y-2.5 font-sans text-sm font-medium">
              <li><a href="#features" className="hover:text-brand">Features</a></li>
              <li><a href="#how" className="hover:text-brand">How it works</a></li>
              <li><a href="#use-cases" className="hover:text-brand">Use cases</a></li>
              <li><a href="#faq" className="hover:text-brand">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-[0.15em] text-sage/60">Get started</h4>
            <ul className="mt-4 space-y-2.5 font-sans text-sm font-medium">
              <li><Link href="/signup" className="hover:text-brand">Create account</Link></li>
              <li><Link href="/login" className="hover:text-brand">Log in</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-[0.15em] text-sage/60">Contact</h4>
            <ul className="mt-4 space-y-2.5 font-sans text-sm font-medium">
              <li>
                <a href="mailto:143saisiddi@gmail.com" className="hover:text-brand">
                  143saisiddi@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>
        <div className="mx-auto mt-14 flex max-w-6xl flex-col items-center justify-between gap-3 border-t-2 border-coal-soft pt-6 font-sans text-xs font-medium text-sage/50 sm:flex-row">
          <span>© {new Date().getFullYear()} CertSaS — Developed by Kalmadi Saisiddi</span>
          <span>Built with Next.js + Supabase</span>
        </div>
      </footer>
    </div>
  )
}
