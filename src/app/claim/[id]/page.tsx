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
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="neo-panel-strong mb-6 rounded-[2rem] p-6 text-center sm:p-8">
        <p className="neo-kicker">Recipient portal</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-4xl">
          Get Your Certificate
        </h1>
        <p className="mt-3 text-sm text-slate-300 sm:text-base">{cert.title}</p>
      </div>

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