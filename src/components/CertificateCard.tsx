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
      className="group neo-panel block rounded-[1.75rem] p-4 transition hover:-translate-y-1 hover:shadow-[0_28px_70px_rgba(0,0,0,0.55)]"
    >
      <div className="relative mb-4 aspect-[3/2] overflow-hidden rounded-[1.25rem] border border-white/10 bg-slate-950">
        {publicUrl?.publicUrl && (
          <img
            src={publicUrl.publicUrl}
            alt={certificate.title}
            className="h-full w-full object-cover"
          />
        )}
        <span
          className={`absolute right-3 top-3 rounded-full px-3 py-1 text-[0.65rem] font-bold uppercase tracking-[0.18em] ${
            certificate.status === 'published'
              ? 'border border-lime-300/30 bg-lime-300/10 text-lime-200'
              : 'border border-amber-300/30 bg-amber-300/10 text-amber-100'
          }`}
        >
          {certificate.status}
        </span>
      </div>

      <h3 className="text-lg font-bold tracking-tight text-white transition group-hover:text-cyan-200">
        {certificate.title}
      </h3>

      <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
        <span className="font-mono">{new Date(certificate.created_at).toLocaleDateString()}</span>
        <span className="font-mono">{claimCount} claim{claimCount !== 1 ? 's' : ''}</span>
      </div>
    </Link>
  )
}
