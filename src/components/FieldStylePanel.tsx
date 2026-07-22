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
    <div className="neon-card-accent p-5">
      <div className="mb-5 border-b-2 border-neon-border pb-2">
        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-neon-muted font-mono">
          TEXT STYLE
        </span>
      </div>

      <div className="space-y-5">
        <div>
          <label className="neon-label">Font Family</label>
          <select
            value={config.fontFamily}
            onChange={(e) => update('fontFamily', e.target.value)}
            className="neon-input cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20fill%3D%22%236b6b80%22%3E%3Cpath%20d%3D%22M2%204l4%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:12px] bg-[right_10px_center] bg-no-repeat pr-8"
          >
            {FONTS.map((f) => (
              <option key={f} value={f} className="bg-neon-bg">
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="neon-label">
            Size: {config.fontSize}px
          </label>
          <input
            type="range"
            min="12"
            max="1500"
            value={config.fontSize}
            onChange={(e) => update('fontSize', Number(e.target.value))}
            className="mt-1 w-full accent-neon-green cursor-pointer"
          />
          <div className="flex justify-between font-mono text-[10px] text-neon-muted mt-0.5">
            <span>12</span>
            <span>1500</span>
          </div>
        </div>

        <div>
          <label className="neon-label">Color</label>
          <div className="mt-1 flex items-center gap-3">
            <input
              type="color"
              value={config.fontColor}
              onChange={(e) => update('fontColor', e.target.value)}
              className="h-9 w-9 cursor-pointer border-2 border-neon-border bg-transparent p-0.5"
            />
            <span className="font-mono text-xs text-neon-muted">{config.fontColor}</span>
          </div>
        </div>

        <div>
          <label className="neon-label">Alignment</label>
          <div className="mt-1 grid grid-cols-3 gap-1">
            {(['left', 'center', 'right'] as const).map((align) => (
              <button
                key={align}
                onClick={() => update('textAlign', align)}
                className={`border-2 py-1.5 text-[11px] font-bold uppercase tracking-wider transition-all duration-150 ${
                  config.textAlign === align
                    ? 'border-neon-green text-neon-green neon-glow-green'
                    : 'border-neon-border text-neon-muted hover:border-neon-border-strong hover:text-white'
                }`}
              >
                {align}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
