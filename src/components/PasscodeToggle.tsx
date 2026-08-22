"use client"

import { useState } from 'react'
import { setPasscode, removePasscode } from '@/lib/actions'

interface PasscodeToggleProps {
  certificateId: string
  enabled: boolean
  onToggle?: (enabled: boolean) => void
}

export default function PasscodeToggle({
  certificateId,
  enabled,
  onToggle,
}: PasscodeToggleProps) {
  const [passcode, setPasscodeState] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // The pass is write-only server-side, so show it back exactly once —
  // right after the admin sets it — with a copy button (FR-44).
  const [justSet, setJustSet] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  async function handleSet() {
    const trimmed = passcode.trim()
    if (trimmed.length < 4) {
      setError('Pass code must be at least 4 characters')
      return
    }
    setSaving(true)
    setError(null)
    const result = await setPasscode(certificateId, trimmed)
    setSaving(false)
    if (result.error) {
      setError(result.error)
      return
    }
    onToggle?.(true)
    setJustSet(trimmed)
    setPasscodeState('')
  }

  async function handleDisable() {
    setSaving(true)
    setError(null)
    const result = await removePasscode(certificateId)
    setSaving(false)
    if (result.error) {
      setError(result.error)
      return
    }
    onToggle?.(false)
    setJustSet(null)
  }

  async function copyPass() {
    if (!justSet) return
    try {
      await navigator.clipboard.writeText(justSet)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
    }
  }

  return (
    <div className="card-pop p-5">
      <div className="flex items-center justify-between">
        <span className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-mute">
          Pass protection
        </span>
        <span className={`badge ${enabled ? 'bg-brand' : 'bg-white text-mute'}`}>
          {enabled ? 'On' : 'Off'}
        </span>
      </div>

      {enabled ? (
        <div className="mt-4 space-y-3">
          <div className="border-2 border-black bg-sage p-2">
            <span className="font-sans text-[11px] font-bold uppercase tracking-wide text-ink">
              PASS CODE ACTIVE — downloads require it
            </span>
          </div>

          {justSet && (
            <div className="border-2 border-black bg-brand p-3 shadow-brut-xs">
              <p className="mb-2 font-sans text-[11px] font-medium leading-relaxed text-ink">
                Your pass code is{' '}
                <span className="font-sans font-bold">{justSet}</span>.
                It&apos;s stored hashed and can&apos;t be shown again — copy it now.
              </p>
              <button
                onClick={copyPass}
                className="btn-secondary w-full text-[11px]"
              >
                {copied ? 'Copied ✓' : 'Copy pass code'}
              </button>
            </div>
          )}

          <p className="font-sans text-xs font-medium leading-relaxed text-mute">
            Set a new code to replace the current one — the old one stops working
            immediately.
          </p>
          <input
            type="text"
            value={passcode}
            onChange={(e) => setPasscodeState(e.target.value)}
            placeholder="New pass code (min 4 chars)"
            maxLength={64}
            className="input text-xs"
          />
          <div className="flex gap-2">
            <button
              onClick={handleSet}
              disabled={saving || !passcode.trim()}
              className="btn-primary flex-1 text-xs"
            >
              {saving ? 'SAVING…' : 'CHANGE PASS'}
            </button>
            <button
              onClick={handleDisable}
              disabled={saving}
              className="btn-danger flex-1 text-xs"
            >
              {saving ? '…' : 'REMOVE'}
            </button>
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <p className="font-sans text-xs font-medium leading-relaxed text-mute">
            Require a pass code before anyone can download this certificate.
          </p>
          <input
            type="text"
            value={passcode}
            onChange={(e) => setPasscodeState(e.target.value)}
            placeholder="Set a pass code (min 4 chars)"
            maxLength={64}
            className="input text-xs"
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSet()
            }}
          />
          <button
            onClick={handleSet}
            disabled={saving || !passcode.trim()}
            className="btn-primary w-full text-xs"
          >
            {saving ? 'SAVING…' : 'ENABLE PASS PROTECTION'}
          </button>
        </div>
      )}

      {error && (
        <div className="mt-3 border-2 border-black border-danger bg-danger/10 p-2">
          <span className="font-sans text-[11px] font-bold text-danger">{error}</span>
        </div>
      )}
    </div>
  )
}
