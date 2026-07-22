import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'

interface CertificateCardProps {
  certificate: any
}

export default async function CertificateCard({ certificate }: CertificateCardProps) {
  const supabase = await createClient()
  const claimCount =
    certificate.certificate_claims?.[0]?.count ?? 0

  const { data: publicUrl } = supabase.storage
    .from('certificate-templates')
    .getPublicUrl(certificate.image_path)

  return (
    <Link
      href={
        certificate.status === 'draft'
          ? `/dashboard/${certificate.id}/edit`
          : `/dashboard/${certificate.id}/stats`
      }
      className="neon-card group block transition-all duration-150 hover:shadow-brutal-green hover:border-neon-green/50"
    >
      <div className="relative aspect-[3/2] overflow-hidden bg-neon-surface">
        {publicUrl?.publicUrl && (
          <img
            src={publicUrl.publicUrl}
            alt={certificate.title}
            className="h-full w-full object-cover"
          />
        )}
        <span
          className={`absolute right-2 top-2 border-2 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider font-mono ${
            certificate.status === 'published'
              ? 'border-neon-green/60 text-neon-green'
              : 'border-neon-warning/60 text-neon-warning'
          }`}
        >
          {certificate.status}
        </span>
      </div>

      <div className="p-4">
        <h3 className="text-sm font-bold text-white group-hover:text-neon-green transition-colors">
          {certificate.title}
        </h3>

        <div className="mt-2 flex items-center justify-between font-mono text-[11px] text-neon-muted">
          <span>{new Date(certificate.created_at).toLocaleDateString()}</span>
          <span>{claimCount} claim{claimCount !== 1 ? 's' : ''}</span>
        </div>
      </div>
    </Link>
  )
}
