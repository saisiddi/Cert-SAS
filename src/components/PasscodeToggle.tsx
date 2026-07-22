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
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-gray-900">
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
          <div className="rounded-md bg-green-50 p-2 text-xs text-green-700">
            Pass protection is on
          </div>
          <button
            onClick={handleDisable}
            disabled={saving}
            className="mt-2 w-full rounded-md border border-red-300 px-3 py-1.5 text-xs text-red-600 hover:bg-red-50 disabled:opacity-50"
          >
            {saving ? 'Removing...' : 'Remove pass protection'}
          </button>
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <p className="text-xs text-gray-500">
            Require a pass code to download this certificate.
          </p>
          <input
            type="text"
            value={passcode}
            onChange={(e) => setPasscodeState(e.target.value)}
            placeholder="Set a pass code (min 4 chars)"
            className="block w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
          {error && (
            <p className="text-xs text-red-600">{error}</p>
          )}
          <button
            onClick={handleEnable}
            disabled={saving}
            className="w-full rounded-md bg-indigo-600 px-3 py-1.5 text-xs text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Enable pass protection'}
          </button>
        </div>
      )}
    </div>
  )
}
