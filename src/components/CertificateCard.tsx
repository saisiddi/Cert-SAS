import Link from 'next/link'

interface CertificateCardProps {
  certificate: {
    id: string
    title: string
    status: 'draft' | 'published'
    passcode_protected: boolean
    created_at: string
    claimCount: number
  }
  imageUrl: string
}

export default function CertificateCard({ certificate, imageUrl }: CertificateCardProps) {
  const published = certificate.status === 'published'

  return (
    <Link
      href={
        published
          ? `/dashboard/${certificate.id}/stats`
          : `/dashboard/${certificate.id}/edit`
      }
      className="card group block overflow-hidden shadow-brutal transition-all duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-brutal-lg"
    >
      <div className="relative aspect-[3/2] overflow-hidden border-b-2 border-black bg-smoke">
        {imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageUrl}
            alt={certificate.title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        )}
        <span
          className={`badge absolute right-2 top-2 ${
            published ? 'bg-brand' : 'bg-white text-mute'
          }`}
        >
          {certificate.status}
        </span>
        {certificate.passcode_protected && (
          <span className="badge absolute left-2 top-2 bg-coal text-brand">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3" aria-hidden="true">
              <rect x="5" y="11" width="14" height="10" rx="2" />
              <path d="M8 11V7a4 4 0 118 0v4" />
            </svg>
            Pass
          </span>
        )}
      </div>

      <div className="p-4">
        <h3 className="truncate font-display text-lg font-extrabold tracking-tighter transition-colors group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
          {certificate.title}
        </h3>

        <div className="mt-1.5 flex items-center justify-between font-sans text-xs font-bold text-mute">
          <span>{new Date(certificate.created_at).toLocaleDateString()}</span>
          <span>
            {certificate.claimCount} claim{certificate.claimCount !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </Link>
  )
}
