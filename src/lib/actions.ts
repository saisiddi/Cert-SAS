"use server"

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function signUp(formData: FormData) {
  try {
    const supabase = await createClient()
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
      },
    })

    if (error) return { error: error.message }
    return { success: true }
  } catch (e: any) {
    return { error: e?.message || 'Sign up failed. Check your Supabase project settings.' }
  }
}

export async function signIn(formData: FormData) {
  try {
    const supabase = await createClient()
    const email = formData.get('email') as string
    const password = formData.get('password') as string

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) return { error: error.message }
    return { success: true }
  } catch (e: any) {
    return { error: e?.message || 'Sign in failed. Check your Supabase project settings.' }
  }
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  revalidatePath('/')
}

export async function createCertificate(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const title = formData.get('title') as string
  const image = formData.get('image') as File | null

  if (!image || !title) return { error: 'Title and image are required' }

  const ext = image.name.split('.').pop() || 'png'
  const filePath = `${user.id}/${crypto.randomUUID()}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('certificate-templates')
    .upload(filePath, image)

  if (uploadError) return { error: uploadError.message }

  // Default dimensions; actual image is loaded in the editor for proper sizing
  const image_width = 1200
  const image_height = 800

  const { data: cert, error: insertError } = await (supabase as any)
    .from('certificates')
    .insert({
      owner_id: user.id,
      title,
      image_path: filePath,
      image_width,
      image_height,
    })
    .select()
    .single()

  if (insertError) return { error: insertError.message }

  revalidatePath('/dashboard')
  return { certificate: cert }
}

export async function getCertificates() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return []

  const { data } = await (supabase as any)
    .from('certificates')
    .select('*, certificate_claims(count)')
    .eq('owner_id', user.id)
    .order('created_at', { ascending: false })

  return data || []
}

export async function getCertificate(id: string) {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('certificates')
    .select('*, certificate_claims(count)')
    .eq('id', id)
    .single()

  return data
}

export async function updateCertificate(
  id: string,
  updates: {
    title?: string
    field_x?: number
    field_y?: number
    font_family?: string
    font_size?: number
    font_color?: string
    text_align?: 'left' | 'center' | 'right'
    status?: 'draft' | 'published'
    passcode_protected?: boolean
    image_width?: number
    image_height?: number
  }
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await (supabase as any)
    .from('certificates')
    .update(updates)
    .eq('id', id)
    .eq('owner_id', user.id)

  if (error) return { error: error.message }
  revalidatePath(`/dashboard/${id}/edit`)
  revalidatePath('/dashboard')
  return { success: true }
}

export async function deleteCertificate(id: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data: cert } = await (supabase as any)
    .from('certificates')
    .select('image_path')
    .eq('id', id)
    .eq('owner_id', user.id)
    .single()

  if (cert?.image_path) {
    await supabase.storage
      .from('certificate-templates')
      .remove([cert.image_path])
  }

  const { error } = await (supabase as any)
    .from('certificates')
    .delete()
    .eq('id', id)
    .eq('owner_id', user.id)

  if (error) return { error: error.message }
  revalidatePath('/dashboard')
  return { success: true }
}

export async function publishCertificate(id: string) {
  return updateCertificate(id, { status: 'published' })
}

export async function unpublishCertificate(id: string) {
  return updateCertificate(id, { status: 'draft' })
}

export async function setPasscode(
  certificateId: string,
  passcode: string | null
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  if (!passcode || passcode.length < 4) {
    return { error: 'Passcode must be at least 4 characters' }
  }

  const { error } = await (supabase as any).rpc('set_certificate_passcode', {
    p_certificate_id: certificateId,
    p_passcode: passcode,
  })

  if (error) return { error: error.message }

  await (supabase as any)
    .from('certificates')
    .update({ passcode_protected: true })
    .eq('id', certificateId)
    .eq('owner_id', user.id)

  revalidatePath(`/dashboard/${certificateId}/edit`)
  return { success: true }
}

export async function removePasscode(certificateId: string) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  await (supabase as any)
    .from('certificate_passcodes')
    .delete()
    .eq('certificate_id', certificateId)

  await (supabase as any)
    .from('certificates')
    .update({ passcode_protected: false })
    .eq('id', certificateId)
    .eq('owner_id', user.id)

  revalidatePath(`/dashboard/${certificateId}/edit`)
  return { success: true }
}

export async function verifyPasscode(certificateId: string, passcode: string) {
  const supabase = await createClient()
  const { data, error } = await (supabase as any).rpc('verify_certificate_passcode', {
    p_certificate_id: certificateId,
    p_passcode: passcode,
  })

  if (error) return { valid: false, error: error.message }
  return { valid: data, error: null }
}

export async function insertClaim(certificateId: string, recipientName: string) {
  const supabase = await createClient()
  await (supabase as any).from('certificate_claims').insert({
    certificate_id: certificateId,
    recipient_name: recipientName,
  })
}

export async function getPublishedCertificate(id: string) {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('certificates')
    .select('*')
    .eq('id', id)
    .eq('status', 'published')
    .single()

  return data
}

export async function getCertificateClaims(id: string) {
  const supabase = await createClient()
  const { data } = await (supabase as any)
    .from('certificate_claims')
    .select('*')
    .eq('certificate_id', id)
    .order('claimed_at', { ascending: false })

  return data || []
}
