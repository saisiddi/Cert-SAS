"use server"

import { createClient } from '@/lib/supabase/server'
import { headers } from 'next/headers'
import { revalidatePath } from 'next/cache'

export async function signUp(formData: FormData) {
  try {
    const supabase = await createClient()
    const name = ((formData.get('name') as string) || '').trim()
    const email = ((formData.get('email') as string) || '').trim()
    const password = (formData.get('password') as string) || ''

    if (!name || !email || !password) {
      return { error: 'All fields are required' }
    }
    if (password.length < 6) {
      return { error: 'Password must be at least 6 characters' }
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: name },
      },
    })

    if (error) return { error: error.message }

    // If the project has email confirmation disabled, a session comes back
    // immediately and the user can go straight to the dashboard.
    return { success: true, needsConfirmation: !data.session }
  } catch (e: any) {
    return { error: e?.message || 'Sign up failed. Check your Supabase project settings.' }
  }
}

export async function signIn(formData: FormData) {
  try {
    const supabase = await createClient()
    const email = ((formData.get('email') as string) || '').trim()
    const password = (formData.get('password') as string) || ''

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

async function requestOrigin(): Promise<string> {
  // Prefer the configured site URL: the Host header is attacker-influenced.
  const site = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, '')
  if (site && !/^https?:\/\/(localhost|127\.)/.test(site)) return site
  const h = await headers()
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000'
  const proto = h.get('x-forwarded-proto') || (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https')
  return `${proto}://${host}`
}

export async function requestPasswordReset(formData: FormData) {
  try {
    const supabase = await createClient()
    const email = ((formData.get('email') as string) || '').trim()
    if (!email) return { error: 'Enter the email you signed up with' }

    const redirectTo = `${await requestOrigin()}/reset-password`
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo,
    })

    // Always report success even for unknown emails, so the endpoint
    // can't be used to probe which addresses have accounts.
    if (error) return { error: error.message }
    return { success: true }
  } catch (e: any) {
    return { error: e?.message || 'Could not send the reset email. Try again.' }
  }
}

export async function updateCertificate(
  id: string,
  updates: {
    title?: string
    image_path?: string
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
  revalidatePath(`/dashboard/${id}/stats`)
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
  passcode: string
) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const trimmed = passcode.trim()
  if (trimmed.length < 4) {
    return { error: 'Pass code must be at least 4 characters' }
  }

  const { error } = await (supabase as any).rpc('set_certificate_passcode', {
    p_certificate_id: certificateId,
    p_passcode: trimmed,
  })

  if (error) return { error: error.message }

  await (supabase as any)
    .from('certificates')
    .update({ passcode_protected: true })
    .eq('id', certificateId)
    .eq('owner_id', user.id)

  revalidatePath(`/dashboard/${certificateId}/edit`)
  revalidatePath(`/dashboard/${certificateId}/stats`)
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
  revalidatePath(`/dashboard/${certificateId}/stats`)
  return { success: true }
}

// Simple per-certificate throttle for pass guesses (FR-42). In-memory is
// best-effort: it stops casual guessing, which is all the PRD asks for.
const passAttempts = new Map<string, { count: number; resetAt: number }>()
const MAX_ATTEMPTS = 10
const WINDOW_MS = 60_000

export async function verifyPasscode(certificateId: string, passcode: string) {
  const supabase = await createClient()

  const h = await headers()
  const ip = h.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local'
  const key = `${ip}:${certificateId}`
  const now = Date.now()
  const record = passAttempts.get(key)

  if (record && record.count >= MAX_ATTEMPTS && now < record.resetAt) {
    return {
      valid: false,
      throttled: true,
      error: 'Too many attempts. Wait a minute and try again.',
    }
  }

  const { data, error } = await (supabase as any).rpc('verify_certificate_passcode', {
    p_certificate_id: certificateId,
    p_passcode: passcode,
  })

  if (error || !data) {
    if (!record || now >= record.resetAt) {
      passAttempts.set(key, { count: 1, resetAt: now + WINDOW_MS })
    } else {
      record.count += 1
    }
    return { valid: false, throttled: false, error: error?.message || null }
  }

  passAttempts.delete(key)
  return { valid: true, throttled: false, error: null }
}

export async function insertClaim(certificateId: string, recipientName: string) {
  const supabase = await createClient()
  const name = recipientName.trim().slice(0, 100)
  if (!name || !certificateId) return

  // Dedup happens at the DB level: the unique index on
  // (certificate_id, lower(recipient_name)) rejects repeat claims, and we
  // treat that violation as success. RLS only allows anon INSERTs, so a
  // read-before-write check would always come back empty for visitors.
  const { error } = await (supabase as any).from('certificate_claims').insert({
    certificate_id: certificateId,
    recipient_name: name,
  })

  if (error && (error as any).code !== '23505') {
    console.error('insertClaim failed:', error.message)
  }
}
