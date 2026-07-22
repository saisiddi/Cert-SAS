import Link from 'next/link'

export default function ClaimNotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="neo-panel-strong max-w-xl rounded-[2rem] p-8">
        <h1 className="mb-2 text-3xl font-black text-white">
          Certificate not available
        </h1>
        <p className="mb-6 text-slate-300">
          This certificate doesn&apos;t exist or is no longer available.
        </p>
        <Link href="/" className="neo-button-primary px-6 py-3 text-white">
          Go home
        </Link>
      </div>
    </div>
  )
}