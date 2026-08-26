import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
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

  return (
    <div className="dots-bg relative flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b-2 border-black bg-brand">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-6">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-brut border-2 border-black bg-black">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-brand" aria-hidden="true">
                <path d="M13 2L4.5 13.5H11L9.5 22 19.5 9.5H13L13 2z" />
              </svg>
            </span>
            <span className="font-display text-2xl font-extrabold tracking-tighter">CertSaS</span>
          </Link>
          <span className="badge hidden bg-white sm:inline-flex">No account needed</span>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-3xl flex-1 px-4 py-12 sm:px-6">
        <div className="mb-10 text-center">
          <h1 className="font-display text-4xl font-extrabold tracking-tighter sm:text-5xl">
            Claim your <span className="text-outline">certificate</span>
          </h1>
          <p className="mt-3 font-sans text-base font-bold">{cert.title}</p>
          <p className="mt-1 font-sans text-sm font-medium text-mute">
            Type your name — it renders live on the certificate.
          </p>
        </div>

        <ClaimForm
          certificateId={cert.id}
          imageUrl={urlData.publicUrl}
          fieldX={Number(cert.field_x)}
          fieldY={Number(cert.field_y)}
          fontFamily={cert.font_family}
          fontSize={cert.font_size}
          fontColor={cert.font_color}
          textAlign={cert.text_align as 'left' | 'center' | 'right'}
          imageWidth={cert.image_width}
          imageHeight={cert.image_height}
          passcodeProtected={cert.passcode_protected}
        />
      </main>

      <footer className="mt-4 border-t-2 border-black bg-coal px-6 py-8 text-center">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-1.5">
          <span className="font-display text-lg font-extrabold tracking-tighter text-white">
            CertSaS
          </span>
          <span className="font-sans text-sm font-bold text-sage/80">
            Developed by Kalmadi Saisiddi
          </span>
          <span className="font-sans text-xs font-medium text-sage/40">
            Built with Next.js + Supabase
          </span>
        </div>
      </footer>
    </div>
  )
}
