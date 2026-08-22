import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import SignOutButton from '@/app/_components/SignOutButton'
import CertificateCard from '@/components/CertificateCard'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: certificates } = await supabase
    .from('certificates')
    .select('*, certificate_claims(count)')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false })

  const list = (certificates || []).map((c: any) => ({
    id: c.id,
    title: c.title,
    status: c.status,
    passcode_protected: c.passcode_protected,
    created_at: c.created_at,
    claimCount: c.certificate_claims?.[0]?.count ?? 0,
    imagePath: c.image_path,
  }))

  const totalClaims = list.reduce((sum: number, c) => sum + c.claimCount, 0)
  const publishedCount = list.filter((c: any) => c.status === 'published').length

  return (
    <div className="dots-bg relative flex min-h-screen flex-col bg-paper">
      <header className="sticky top-0 z-40 border-b-2 border-black bg-brand">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-brut border-2 border-black bg-black">
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5 text-brand" aria-hidden="true">
                <path d="M13 2L4.5 13.5H11L9.5 22 19.5 9.5H13L13 2z" />
              </svg>
            </span>
            <span className="font-display text-2xl font-extrabold tracking-tighter">CertSaS</span>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link href="/dashboard/new" className="btn-primary btn-sm sm:text-sm">
              + New
            </Link>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="relative mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-4xl font-extrabold tracking-tighter sm:text-5xl">
              My certificates
            </h1>
            <p className="mt-1 font-sans text-sm font-medium text-mute">{user.email}</p>
          </div>
          {list.length > 0 && (
            <div className="flex flex-wrap gap-2 font-sans text-xs font-bold uppercase tracking-wider">
              <span className="badge bg-white">{list.length} total</span>
              <span className="badge bg-brand">{publishedCount} published</span>
              <span className="badge bg-coal text-white">{totalClaims} claims</span>
            </div>
          )}
        </div>

        {list.length === 0 && (
          <div className="card-pop flex flex-col items-center justify-center py-24">
            <span className="badge mb-5 bg-sage">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              Nothing here yet
            </span>
            <p className="font-display text-2xl font-extrabold tracking-tighter">
              No certificates yet
            </p>
            <p className="mb-7 mt-1 font-sans text-sm font-medium text-mute">
              Upload a template and publish your first one — takes about two minutes.
            </p>
            <Link href="/dashboard/new" className="btn-primary px-6 py-3 text-xs">
              + Add certificate
            </Link>
          </div>
        )}

        {list.length > 0 && (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((cert: any) => (
              <CertificateCard
                key={cert.id}
                certificate={cert}
                imageUrl={supabase.storage
                  .from('certificate-templates')
                  .getPublicUrl(cert.imagePath).data.publicUrl}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
