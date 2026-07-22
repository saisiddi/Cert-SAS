"use client"

import { useState } from 'react'
import { setPasscode, removePasscode } from '@/lib/actions'

interface PasscodeToggleProps {
  certificateId: string
  enabled: boolean
  onToggle: (enabled: boolean) => void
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
      onToggle(true)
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
      onToggle(false)
    }
    setSaving(false)
  }

  return (
    <div className="neo-panel rounded-[1.5rem] p-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-[0.18em] text-white">
          Pass Protection
        </h3>
        <label className="relative inline-flex cursor-pointer items-center">
          <input
            type="checkbox"
            checked={enabled}
            onChange={enabled ? handleDisable : () => {}}
            className="peer sr-only"
          />
          <div className="h-5 w-9 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-4 after:w-4 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all peer-checked:bg-indigo-600 peer-checked:after:translate-x-full peer-checked:after:border-white" />
        </label>
      </div>

      {enabled ? (
        <div className="mt-3">
          <div className="rounded-2xl border border-lime-300/20 bg-lime-300/10 p-3 text-xs text-lime-100">
            Pass protection is on
          </div>
          <button
            onClick={handleDisable}
            disabled={saving}
            className="neo-button-danger mt-3 w-full px-3 py-2 text-xs disabled:opacity-50"
          >
            {saving ? 'Removing...' : 'Remove pass protection'}
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <p className="text-xs text-slate-400">
            Require a pass code to download this certificate.
          </p>
          <input
            type="text"
            value={passcode}
            onChange={(e) => setPasscodeState(e.target.value)}
            placeholder="Set a pass code (min 4 chars)"
            className="neo-input py-2 text-sm"
          />
          {error && (
            <p className="text-xs text-rose-300">{error}</p>
          )}
          <button
            onClick={handleEnable}
            disabled={saving}
            className="neo-button-primary w-full px-3 py-2 text-xs disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Enable pass protection'}
          </button>
        </div>
      )}
    </div>
  )
}
