// Single source of truth for certificate fonts: used by the editor picker, the
// editor canvas and the claim-page renderer. Web fonts are self-hosted OFL files
// declared in src/app/certificate-fonts.css; keep both in sync.
export const WEB_FONTS = ['Great Vibes', 'Dancing Script', 'Playfair Display', 'Cinzel', 'Lora', 'Montserrat'] as const
// Present on most desktops but not guaranteed on phones, so they fall back to a generic family.
export const SYSTEM_FONTS = ['Helvetica', 'Arial', 'Times New Roman', 'Courier New'] as const
export const FONT_OPTIONS: readonly string[] = [...WEB_FONTS, ...SYSTEM_FONTS]
export const DEFAULT_FONT = 'Helvetica'
export const DEFAULT_COLOR = '#000000'

const FALLBACK: Record<string, string> = {
  'Great Vibes': 'cursive', 'Dancing Script': 'cursive',
  'Playfair Display': 'serif', Cinzel: 'serif', Lora: 'serif',
  Montserrat: 'sans-serif',
  Georgia: 'serif', 'Times New Roman': 'serif', 'Courier New': 'monospace',
  'Trebuchet MS': 'sans-serif', Impact: 'sans-serif', Verdana: 'sans-serif',
}

// CSS font-family value: quoted name plus a generic fallback (handles legacy stored fonts like Georgia).
export function fontStack(family: string | null | undefined): string {
  const f = family || DEFAULT_FONT
  return `"${f}", ${FALLBACK[f] || 'sans-serif'}`
}

const isWebFont = (f: string) => (WEB_FONTS as readonly string[]).includes(f)

// Canvas silently falls back for web fonts that aren't loaded yet, so wait for the
// font (the subset covering `text`) before drawing. Never fails silently.
export async function loadCertFont(family: string | null | undefined, size: number, text = 'A'): Promise<boolean> {
  const f = family || DEFAULT_FONT
  if (!isWebFont(f) || typeof document === 'undefined') return true
  try {
    const loaded = await document.fonts.load(`${Math.max(size, 12)}px "${f}"`, text || 'A')
    await document.fonts.ready
    if (loaded.length === 0) throw new Error('no matching font face')
    return true
  } catch (e) {
    console.error(`[certificate] font "${f}" failed to load, using fallback:`, e)
    return false
  }
}
