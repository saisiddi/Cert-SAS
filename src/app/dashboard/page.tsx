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
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b-2 border-neon-border px-6 py-4">
        <Link href="/dashboard" className="text-lg font-bold tracking-tight text-neon-green">
          CertSaS
        </Link>
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/new"
            className="neon-btn-primary text-xs"
          >
            + New
          </Link>
          <SignOutButton />
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white">My Certificates</h1>
          <p className="mt-1 text-sm text-neon-muted font-mono">
            {user?.email}
          </p>
        </div>

        {certList.length === 0 && (
          <div className="neon-card flex flex-col items-center justify-center py-24">
            <div className="mb-4 border-2 border-neon-border px-4 py-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-muted font-mono">
                EMPTY
              </span>
            </div>
            <p className="mb-1 text-lg text-white">No certificates yet</p>
            <p className="mb-6 text-sm text-neon-muted">
              Create your first certificate to get started
            </p>
            <Link
              href="/dashboard/new"
              className="neon-btn-primary px-6 py-3 text-xs"
            >
              + Add certificate
            </Link>
          </div>
        )}

        {certList.length > 0 && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {certList.map((cert) => (
              <CertificateCard key={cert.id} certificate={cert} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
