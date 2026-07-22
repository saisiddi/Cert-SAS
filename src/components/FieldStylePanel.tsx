"use client"

interface FieldStylePanelProps {
  config: {
    fontFamily: string
    fontSize: number
    fontColor: string
    textAlign: 'left' | 'center' | 'right'
  }
  onChange: (config: any) => void
}

const FONTS = [
  'Helvetica',
  'Arial',
  'Georgia',
  'Times New Roman',
  'Courier New',
  'Verdana',
  'Trebuchet MS',
  'Impact',
]

export default function FieldStylePanel({ config, onChange }: FieldStylePanelProps) {

  function update(key: string, value: any) {
    onChange({ ...config, [key]: value })
  }

  return (
    <div className="rounded-lg border bg-white p-4 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-gray-900">
        Text Style
      </h3>

      <div className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-gray-700">
            Font Family
          </label>
          <select
            value={config.fontFamily}
            onChange={(e) => update('fontFamily', e.target.value)}
            className="mt-1 block w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {FONTS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700">
            Font Size: {config.fontSize}px
          </label>
          <input
            type="range"
            min="12"
            max="120"
            value={config.fontSize}
            onChange={(e) => update('fontSize', Number(e.target.value))}
            className="mt-1 w-full"
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700">
            Font Color
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              type="color"
              value={config.fontColor}
              onChange={(e) => update('fontColor', e.target.value)}
              className="h-8 w-8 cursor-pointer rounded border"
            />
            <span className="text-xs text-gray-500">{config.fontColor}</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-700">
            Alignment
          </label>
          <div className="mt-1 flex gap-1">
            {(['left', 'center', 'right'] as const).map((align) => (
              <button
                key={align}
                onClick={() => update('textAlign', align)}
                className={`flex-1 rounded px-2 py-1 text-xs font-medium ${
                  config.textAlign === align
                    ? 'bg-indigo-100 text-indigo-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {align.charAt(0).toUpperCase() + align.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
