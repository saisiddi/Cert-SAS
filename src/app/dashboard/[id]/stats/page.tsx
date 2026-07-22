import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import QrModal from '@/components/QrModal'
import DeleteButton from './DeleteButton'
import PasscodeToggle from '@/components/PasscodeToggle'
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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="neo-panel-strong mb-8 rounded-[2rem] p-6 sm:p-8">
        <p className="neo-kicker">Certificate analytics</p>
        <h1 className="mt-2 text-3xl font-black tracking-tight text-white">{cert.title}</h1>
        <p className="mt-3 text-sm text-slate-300">
          Status: {cert.status} &middot; Created {new Date(cert.created_at).toLocaleDateString()}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div>
          <QrModal
            certificateId={cert.id}
            passcode={cert.passcode_protected ? 'set' : undefined}
            onClose={() => {}}
            standalone
          />

          <div className="mt-4">
            <PasscodeToggle
              certificateId={cert.id}
              enabled={cert.passcode_protected}
              onToggle={() => {}}
            />
          </div>

          <div className="mt-4">
            <DeleteButton certificateId={cert.id} />
          </div>
        </div>

        <div>
          <div className="neo-panel rounded-[1.75rem] p-4 sm:p-5">
            <h2 className="mb-3 text-lg font-bold text-white">
              Claims ({claimList.length})
            </h2>
            {claimList.length === 0 && (
              <p className="text-sm text-slate-400">No claims yet.</p>
            )}
            {claimList.length > 0 && (
              <div className="max-h-96 space-y-2 overflow-y-auto">
                {claimList.map((claim) => (
                  <div
                    key={claim.id}
                    className="rounded-2xl border border-white/10 bg-white/5 p-3 text-sm"
                  >
                    <p className="font-semibold text-white">{claim.recipient_name}</p>
                    <p className="text-xs text-slate-400">
                      {new Date(claim.claimed_at).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}