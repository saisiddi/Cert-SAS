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
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b-2 border-neon-border px-6 py-4">
        <span className="text-lg font-bold tracking-tight text-neon-green">CertSaS</span>
      </header>

      <main className="mx-auto max-w-2xl px-4 py-10">
        <div className="mb-10 text-center">
          <div className="mb-3 inline-block border-2 border-neon-border px-3 py-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-muted font-mono">
              CERTIFICATE
            </span>
          </div>
          <h1 className="text-4xl font-bold text-white">Get Your Certificate</h1>
          <p className="mt-2 text-base text-neon-muted">{cert.title}</p>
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
      </main>
    </div>
  )
}
