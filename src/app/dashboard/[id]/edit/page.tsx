import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import CertificateEditor from '@/components/CertificateEditor'
import type { Database } from '@/types/supabase'

type CertificateRow = Database['public']['Tables']['certificates']['Row']

export default async function EditCertificatePage({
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

  return <CertificateEditor certificate={certificate as unknown as CertificateRow} />
}