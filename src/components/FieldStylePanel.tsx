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
    <div className="neo-panel rounded-[1.5rem] p-4 shadow-[0_24px_70px_rgba(0,0,0,0.35)]">
      <h3 className="mb-4 text-sm font-bold uppercase tracking-[0.18em] text-white">
        Text Style
      </h3>

      <div className="space-y-4">
        <div>
          <label className="neo-label mb-2">
            Font Family
          </label>
          <select
            value={config.fontFamily}
            onChange={(e) => update('fontFamily', e.target.value)}
            className="neo-select"
          >
            {FONTS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="neo-label mb-2">
            Font Size: {config.fontSize}px
          </label>
          <input
            type="range"
            min="12"
            max="120"
            value={config.fontSize}
            onChange={(e) => update('fontSize', Number(e.target.value))}
            className="mt-1 w-full accent-cyan-300"
          />
        </div>

        <div>
          <label className="neo-label mb-2">
            Font Color
          </label>
          <div className="mt-1 flex items-center gap-2">
            <input
              type="color"
              value={config.fontColor}
              onChange={(e) => update('fontColor', e.target.value)}
              className="h-10 w-10 cursor-pointer rounded-2xl border border-white/10 bg-transparent"
            />
            <span className="font-mono text-xs text-slate-400">{config.fontColor}</span>
          </div>
        </div>

        <div>
          <label className="neo-label mb-2">
            Alignment
          </label>
          <div className="mt-1 flex gap-2">
            {(['left', 'center', 'right'] as const).map((align) => (
              <button
                key={align}
                onClick={() => update('textAlign', align)}
                className={`flex-1 rounded-full px-3 py-2 text-xs font-bold uppercase tracking-[0.18em] ${
                  config.textAlign === align
                    ? 'border border-cyan-300/30 bg-cyan-300/10 text-cyan-100'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:border-cyan-300/30 hover:bg-cyan-300/5'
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
