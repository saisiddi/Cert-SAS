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
      className="group rounded-lg border bg-white p-4 shadow-sm transition hover:shadow-md"
    >
      <div className="relative mb-3 aspect-[3/2] overflow-hidden rounded-md bg-gray-100">
        {publicUrl?.publicUrl && (
          <img
            src={publicUrl.publicUrl}
            alt={certificate.title}
            className="h-full w-full object-cover"
          />
        )}
        <span
          className={`absolute right-2 top-2 rounded-full px-2 py-0.5 text-xs font-medium ${
            certificate.status === 'published'
              ? 'bg-green-100 text-green-700'
              : 'bg-yellow-100 text-yellow-700'
          }`}
        >
          {certificate.status}
        </span>
      </div>

      <h3 className="font-semibold text-gray-900 group-hover:text-indigo-600">
        {certificate.title}
      </h3>

      <div className="mt-1 flex items-center justify-between text-xs text-gray-500">
        <span>{new Date(certificate.created_at).toLocaleDateString()}</span>
        <span>{claimCount} claim{claimCount !== 1 ? 's' : ''}</span>
      </div>
    </Link>
  )
}
