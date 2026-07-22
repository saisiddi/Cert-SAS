import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import QrModal from '@/components/QrModal'
import DeleteButton from './DeleteButton'
import PasscodeToggle from '@/components/PasscodeToggle'
import SignOutButton from '@/app/_components/SignOutButton'
import type { Database } from '@/types/supabase'

type CertificateRow = Database['public']['Tables']['certificates']['Row']
type ClaimRow = Database['public']['Tables']['certificate_claims']['Row']

export default async function StatsPage({
  params,
}: {
  params: { id: string }
}) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: certificate } = await supabase
    .from('certificates')
    .select('*')
    .eq('id', params.id)
    .eq('owner_id', user!.id)
    .single()

  if (!certificate) notFound()

  const cert = certificate as unknown as CertificateRow

  const { data: claims } = await supabase
    .from('certificate_claims')
    .select('*')
    .eq('certificate_id', params.id)
    .order('claimed_at', { ascending: false })

  const claimList = (claims || []) as unknown as ClaimRow[]

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b-2 border-neon-border px-6 py-4">
        <div className="flex items-center gap-4">
          <Link href="/dashboard" className="font-mono text-xs text-neon-muted hover:text-white transition-colors">
            ← DASHBOARD
          </Link>
          <span className="text-lg font-bold tracking-tight text-neon-green">CertSaS</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href={`/dashboard/${cert.id}/edit`}
            className="neon-btn-secondary text-xs"
          >
            EDIT
          </Link>
          <SignOutButton />
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8">
        <div className="mb-8">
          <div className="mb-2 inline-block border-2 border-neon-border px-3 py-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-muted font-mono">
              CERTIFICATE OVERVIEW
            </span>
          </div>
          <h1 className="text-3xl font-bold text-white">{cert.title}</h1>
          <p className="mt-1 font-mono text-xs text-neon-muted">
            STATUS: <span className={cert.status === 'published' ? 'text-neon-green' : 'text-neon-warning'}>{cert.status.toUpperCase()}</span>
            {' // '}CREATED: {new Date(cert.created_at).toLocaleDateString()}
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <QrModal
              certificateId={cert.id}
              passcode={cert.passcode_protected ? 'set' : undefined}
              onClose={() => {}}
              standalone
            />

            <PasscodeToggle
              certificateId={cert.id}
              enabled={cert.passcode_protected}
              onToggle={() => {}}
            />

            <DeleteButton certificateId={cert.id} />
          </div>

          <div>
            <div className="neon-card-accent p-5">
              <div className="mb-4 border-b-2 border-neon-border pb-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-muted font-mono">
                  CLAIMS ({claimList.length})
                </span>
              </div>
              {claimList.length === 0 && (
                <p className="text-sm text-neon-muted font-mono">No claims yet.</p>
              )}
              {claimList.length > 0 && (
                <div className="max-h-96 space-y-2 overflow-y-auto scrollbar-thin">
                  {claimList.map((claim, i) => (
                    <div
                      key={claim.id}
                      className="border-2 border-neon-border bg-neon-surface p-3"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-bold text-white">{claim.recipient_name}</p>
                        <span className="font-mono text-[10px] text-neon-muted">#{i + 1}</span>
                      </div>
                      <p className="mt-1 font-mono text-[11px] text-neon-muted">
                        {new Date(claim.claimed_at).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
