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

  async function handleEnable() {
    if (passcode.length < 4) {
      setError('Passcode must be at least 4 characters')
      return
    }
    setSaving(true)
    setError(null)
    const result = await setPasscode(certificateId, passcode)
    if (result.error) {
      setError(result.error)
    } else {
      onToggle?.(true)
      setPasscodeState('')
    }
    setSaving(false)
  }

  async function handleDisable() {
    setSaving(true)
    setError(null)
    const result = await removePasscode(certificateId)
    if (result.error) {
      setError(result.error)
    } else {
      onToggle?.(false)
    }
    setSaving(false)
  }

  return (
    <div className="neon-card-accent p-5">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-muted font-mono">
            PASS PROTECTION
          </span>
        </div>
        <label className="relative inline-flex cursor-pointer items-center">
          <input
            type="checkbox"
            checked={enabled}
            onChange={enabled ? handleDisable : () => {}}
            className="peer sr-only"
          />
          <div className="h-5 w-9 border-2 border-neon-border bg-transparent after:absolute after:left-[2px] after:top-[2px] after:h-[12px] after:w-[12px] after:border-2 after:border-neon-muted after:bg-neon-bg after:transition-all peer-checked:border-neon-green peer-checked:after:translate-x-full peer-checked:after:border-neon-green peer-checked:after:bg-neon-green" />
        </label>
      </div>

      {enabled ? (
        <div className="mt-4 space-y-3">
          <div className="border-2 border-neon-green/40 bg-neon-green/5 p-2">
            <span className="font-mono text-[11px] text-neon-green">
              PASS CODE ACTIVE
            </span>
          </div>
          <button
            onClick={handleDisable}
            disabled={saving}
            className="neon-btn-danger w-full text-xs"
          >
            {saving ? 'REMOVING...' : 'REMOVE PASS PROTECTION'}
          </button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <p className="text-xs text-neon-muted leading-relaxed">
            Require a pass code to download this certificate.
          </p>
          <input
            type="text"
            value={passcode}
            onChange={(e) => setPasscodeState(e.target.value)}
            placeholder="Set a pass code (min 4 chars)"
            className="neon-input text-xs"
          />
          {error && (
            <div className="border-2 border-neon-danger/40 bg-neon-danger/5 p-2">
              <span className="font-mono text-[11px] text-neon-danger">{error}</span>
            </div>
          )}
          <button
            onClick={handleEnable}
            disabled={saving}
            className="neon-btn-primary w-full text-xs"
          >
            {saving ? 'SAVING...' : 'ENABLE PASS PROTECTION'}
          </button>
        </div>
      )}
    </div>
  )
}
