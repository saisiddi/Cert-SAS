import { createClient } from '@/lib/supabase/server'
import { notFound, redirect } from 'next/navigation'
import Link from 'next/link'
import QrModal from '@/components/QrModal'
import DeleteButton from './DeleteButton'
import PublishToggle from './PublishToggle'
import PasscodeToggle from '@/components/PasscodeToggle'
import SignOutButton from '@/app/_components/SignOutButton'
import type { Database } from '@/types/supabase'

type CertificateRow = Database['public']['Tables']['certificates']['Row']
type ClaimRow = Database['public']['Tables']['certificate_claims']['Row']

export const dynamic = 'force-dynamic'

export default async function StatsPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: certificate } = await supabase
    .from('certificates')
    .select('*')
    .eq('id', params.id)
    .eq('owner_id', user.id)
    .single()

  if (!certificate) notFound()

  const cert = certificate as unknown as CertificateRow

  const { data: claims } = await supabase
    .from('certificate_claims')
    .select('*')
    .eq('certificate_id', params.id)
    .order('claimed_at', { ascending: false })

  const claimList = (claims || []) as unknown as ClaimRow[]
  const published = cert.status === 'published'

  return (
    <div className="dots-bg relative flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b-2 border-black bg-brand">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-4">
            <Link href="/dashboard" className="btn-secondary btn-sm shrink-0">
              ← Dashboard
            </Link>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href={`/dashboard/${cert.id}/edit`} className="btn-secondary btn-sm">
              Edit
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-10">
          <span className={`badge mb-3 ${published ? 'bg-brand' : 'bg-white text-mute'}`}>
            {cert.status}
          </span>
          <h1 className="font-display text-4xl font-extrabold tracking-tighter sm:text-5xl">
            {cert.title}
          </h1>
          <div className="mt-4 flex flex-wrap gap-2 font-sans text-xs font-bold uppercase tracking-wider">
            <span className="badge bg-white">Created {new Date(cert.created_at).toLocaleDateString()}</span>
            <span className="badge bg-coal text-white">
              {claimList.length} claim{claimList.length !== 1 ? 's' : ''}
            </span>
            {cert.passcode_protected && (
              <span className="badge bg-sage">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-3 w-3" aria-hidden="true">
                  <rect x="5" y="11" width="14" height="10" rx="2" />
                  <path d="M8 11V7a4 4 0 118 0v4" />
                </svg>
                Pass protected
              </span>
            )}
          </div>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div className="min-w-0 space-y-6">
            <div className="card-pop p-5">
              <div className="mb-4 flex items-center gap-2 border-b-2 border-black pb-3">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9 12l2 2 4-4" />
                </svg>
                <span className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-mute">
                  Publish status
                </span>
              </div>
              <p className="mb-4 font-sans text-xs font-medium leading-relaxed text-mute">
                {published
                  ? 'Live — anyone with the QR or link can claim this certificate. Unpublishing immediately disables the claim page.'
                  : "Draft — the QR and claim link don't work until you publish."}
              </p>
              <PublishToggle certificateId={cert.id} status={cert.status} />
            </div>

            {published ? (
              <QrModal certificateId={cert.id} passcodeProtected={cert.passcode_protected} standalone />
            ) : (
              <div className="card flex flex-col items-center justify-center p-8 text-center">
                <span className="badge mb-3 bg-smoke text-mute">Waiting</span>
                <p className="font-display text-lg font-extrabold tracking-tighter">
                  QR code appears after publishing
                </p>
                <p className="mt-1 font-sans text-xs font-medium text-mute">
                  Publish to get the shareable QR code and claim link.
                </p>
              </div>
            )}

            <PasscodeToggle certificateId={cert.id} enabled={cert.passcode_protected} />

            <DeleteButton certificateId={cert.id} />
          </div>

          <div className="card-pop min-w-0 p-5">
            <div className="mb-4 flex items-center justify-between border-b-2 border-black pb-3">
              <span className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-mute">
                Claims ({claimList.length})
              </span>
            </div>
            {claimList.length === 0 && (
              <div className="py-10 text-center">
                <p className="font-display text-lg font-extrabold tracking-tighter">
                  No claims yet
                </p>
                <p className="mt-1 font-sans text-xs font-medium text-mute">
                  They&apos;ll appear here the moment someone downloads their certificate.
                </p>
              </div>
            )}
            {claimList.length > 0 && (
              <div className="scrollbar-thin max-h-[28rem] space-y-2 overflow-y-auto pr-1">
                {claimList.map((claim, i) => (
                  <div key={claim.id} className="rounded-brut border-2 border-black bg-white p-3 shadow-brut-xs transition-all hover:translate-x-[2px] hover:translate-y-[2px] hover:shadow-none">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate font-sans text-sm font-bold">{claim.recipient_name}</p>
                      <span className="shrink-0 badge bg-brand !px-2 !py-0">
                        #{claimList.length - i}
                      </span>
                    </div>
                    <p className="mt-1 font-sans text-[11px] font-medium text-mute">
                      {new Date(claim.claimed_at).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
