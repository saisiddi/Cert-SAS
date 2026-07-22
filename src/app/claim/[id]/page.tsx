import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import ClaimForm from './ClaimForm'
import type { Database } from '@/types/supabase'

type CertificateRow = Database['public']['Tables']['certificates']['Row']

export default async function ClaimPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()

  const { data: certificate } = await supabase
    .from('certificates')
    .select('*')
    .eq('id', params.id)
    .eq('status', 'published')
    .single()

  if (!certificate) {
    notFound()
  }

  const cert = certificate as unknown as CertificateRow

  const { data: urlData } = supabase.storage
    .from('certificate-templates')
    .getPublicUrl(cert.image_path)

  const imageUrl = urlData.publicUrl

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-2 text-2xl font-bold text-center">Get Your Certificate</h1>
      <p className="mb-8 text-center text-gray-500">
        {cert.title}
      </p>

      <ClaimForm
        certificateId={cert.id}
        imageUrl={imageUrl}
        fieldX={cert.field_x}
        fieldY={cert.field_y}
        fontFamily={cert.font_family}
        fontSize={cert.font_size}
        fontColor={cert.font_color}
        textAlign={cert.text_align as 'left' | 'center' | 'right'}
        imageWidth={cert.image_width}
        imageHeight={cert.image_height}
        passcodeProtected={cert.passcode_protected}
      />
    </div>
  )
}