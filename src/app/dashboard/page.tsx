import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import SignOutButton from '@/app/_components/SignOutButton'
import CertificateCard from '@/components/CertificateCard'
import type { Database } from '@/types/supabase'

type CertificateRow = Database['public']['Tables']['certificates']['Row']

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { data: certificates } = await supabase
    .from('certificates')
    .select('*, certificate_claims(count)')
    .eq('owner_id', user!.id)
    .order('created_at', { ascending: false })

  const certList = (certificates || []) as unknown as (CertificateRow & { certificate_claims: { count: number }[] })[]

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="neo-panel-strong mb-8 rounded-[2rem] p-6 sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <p className="neo-kicker">Workspace</p>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              My Certificates
            </h1>
            <p className="max-w-2xl text-sm leading-6 text-slate-300">
              Logged in as {user?.email}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link href="/dashboard/new" className="neo-button-primary px-5 py-3 text-sm">
              + Add certificate
            </Link>
            <SignOutButton />
          </div>
        </div>
      </div>

      {certList.length === 0 && (
        <div className="neo-panel flex flex-col items-center justify-center rounded-[2rem] border-dashed py-20 text-center">
          <p className="text-lg font-semibold text-white">No certificates yet</p>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            Create your first certificate to start publishing QR-ready downloads.
          </p>
          <Link href="/dashboard/new" className="neo-button-primary mt-6 px-6 py-3 text-white">
            + Add certificate
          </Link>
        </div>
      )}

      {certList.length > 0 && (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {certList.map((cert) => (
            <CertificateCard key={cert.id} certificate={cert} />
          ))}
        </div>
      )}
    </div>
  )
}