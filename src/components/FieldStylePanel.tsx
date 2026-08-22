"use client"

interface FieldStylePanelProps {
  config: {
    fontFamily: string
    fontSize: number
    fontColor: string
    textAlign: 'left' | 'center' | 'right'
  }
  onChange: (config: FieldStylePanelProps['config']) => void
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
  function update<K extends keyof FieldStylePanelProps['config']>(
    key: K,
    value: FieldStylePanelProps['config'][K]
  ) {
    onChange({ ...config, [key]: value })
  }

  return (
    <div className="card-pop p-5">
      <div className="mb-5 flex items-center gap-2 border-b-2 border-black pb-3">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
          <path d="M4 7V5h16v2M12 5v14m-4 0h8" />
        </svg>
        <span className="font-sans text-xs font-bold uppercase tracking-[0.12em] text-mute">
          Text style
        </span>
      </div>

      <div className="space-y-5">
        <div>
          <label htmlFor="font-family" className="label">
            Font family
          </label>
          <select
            id="font-family"
            value={config.fontFamily}
            onChange={(e) => update('fontFamily', e.target.value)}
            className="input cursor-pointer appearance-none bg-[url('data:image/svg+xml;charset=utf-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2212%22%20height%3D%2212%22%20fill%3D%22%23000000%22%3E%3Cpath%20d%3D%22M2%204l4%204%204-4%22%2F%3E%3C%2Fsvg%3E')] bg-[length:12px] bg-[right_10px_center] bg-no-repeat pr-8"
          >
            {FONTS.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="font-size" className="label">
            Size <span className="text-ink">{config.fontSize}px</span>
          </label>
          <div className="mt-2 flex items-center gap-3">
            <input
              id="font-size"
              type="range"
              min="12"
              max="400"
              value={Math.min(config.fontSize, 400)}
              onChange={(e) => update('fontSize', Number(e.target.value))}
              className="range-brutal w-full cursor-pointer"
            />
            <input
              type="number"
              min="12"
              max="1500"
              value={config.fontSize}
              onChange={(e) => update('fontSize', Math.max(12, Math.min(1500, Number(e.target.value) || 12)))}
              className="input w-20 shrink-0 py-1 text-right font-sans text-xs font-bold"
            />
          </div>
        </div>

        <div>
          <label htmlFor="font-color" className="label">
            Color
          </label>
          <div className="mt-1 flex items-center gap-3">
            <input
              id="font-color"
              type="color"
              value={config.fontColor}
              onChange={(e) => update('fontColor', e.target.value)}
              className="h-9 w-14 cursor-pointer rounded-brut border-2 border-black bg-white p-0.5"
            />
            <span className="rounded-brut border-2 border-black bg-smoke px-2 py-1 font-sans text-xs font-bold uppercase">
              {config.fontColor}
            </span>
          </div>
        </div>

        <div>
          <span className="label">Alignment</span>
          <div className="mt-1 grid grid-cols-3 gap-1.5">
            {(['left', 'center', 'right'] as const).map((align) => (
              <button
                key={align}
                onClick={() => update('textAlign', align)}
                aria-pressed={config.textAlign === align}
                className={`border-2 border-black py-1.5 font-sans text-[11px] font-bold uppercase tracking-wider transition-all duration-150 ${
                  config.textAlign === align
                    ? 'translate-x-[2px] translate-y-[2px] bg-brand shadow-none'
                    : 'bg-white text-mute shadow-brut-xs hover:text-ink'
                }`}
              >
                {align === 'left' ? '◧' : align === 'center' ? '▣' : '◨'} {align}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
