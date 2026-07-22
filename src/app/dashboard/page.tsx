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
    <div className="mx-auto max-w-5xl px-4 py-8">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">My Certificates</h1>
          <p className="text-sm text-gray-500">
            Logged in as {user?.email}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/dashboard/new"
            className="rounded-md bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700"
          >
            + Add certificate
          </Link>
          <SignOutButton />
        </div>
      </div>

      {certList.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-gray-300 py-20">
          <p className="mb-2 text-lg text-gray-500">No certificates yet</p>
          <p className="mb-6 text-sm text-gray-400">
            Create your first certificate to get started
          </p>
          <Link
            href="/dashboard/new"
            className="rounded-md bg-indigo-600 px-6 py-3 text-white hover:bg-indigo-700"
          >
            + Add certificate
          </Link>
        </div>
      )}

      {certList.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {certList.map((cert) => (
            <CertificateCard key={cert.id} certificate={cert} />
          ))}
        </div>
      )}
    </div>
  )
}