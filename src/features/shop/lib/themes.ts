/**
 * Színtémák: az app három "márkaszínét" cserélik (a jet és a smoke alap marad):
 *  primary = a `--turquoise` (gombok, kiemelések), deep = a `--dark-cyan` (mély árnyalat, fókusz), accent = az `--orange` (warning, meleg akcent).
 * A téma csak a saját felületet színezi. Új téma = egy sor ide + egy `theme` típusú tétel az `items.ts`-ben.
 */
export interface Palette {
  primary: string
  deep: string
  accent: string
}

export const THEMES: Record<string, Palette> = {
  'blueberry-punch': { primary: '#2C7BFF', deep: '#1E40AF', accent: '#EC4899' },
  'garden-party': { primary: '#10B981', deep: '#059669', accent: '#F97316' },
  'red-velvet': { primary: '#FB7185', deep: '#E11D48', accent: '#06B6D4' },
}

export const PALETTE_STORAGE_KEY = 'palette-vars'

const JET = '#1F2937'
const WHITE = '#FFFFFF'

function luminance(hex: string): number {
  const n = parseInt(hex.replace('#', ''), 16)
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * ch[0]! + 0.7152 * ch[1]! + 0.0722 * ch[2]!
}

const contrast = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x! + 0.05) / (y! + 0.05)
}

/** A primary színen olvasható szövegszín (jet vagy fehér, amelyikkel nagyobb a kontraszt). */
export const readableOn = (hex: string): string => (contrast(hex, JET) >= contrast(hex, WHITE) ? JET : WHITE)

/** A témához tartozó CSS-változók. */
export function paletteVars(p: Palette): Record<string, string> {
  const fg = readableOn(p.primary)
  return {
    '--turquoise': p.primary,
    '--dark-cyan': p.deep,
    '--orange': p.accent,
    '--primary-foreground': fg,
    '--sidebar-primary-foreground': fg,
  }
}

/** Ráteszi a témát a <html>-re (null = az alap színek), és eltárolja, hogy a következő betöltésnél villanás nélkül jöjjön. */
export function applyPalette(themeId: string | null | undefined): void {
  if (typeof document === 'undefined') return
  const palette = themeId ? THEMES[themeId] : undefined
  const style = document.documentElement.style
  const vars = palette ? paletteVars(palette) : null
  for (const k of Object.keys(paletteVars(THEMES['garden-party']!))) {
    if (vars) style.setProperty(k, vars[k]!)
    else style.removeProperty(k)
  }
  try {
    if (vars) localStorage.setItem(PALETTE_STORAGE_KEY, JSON.stringify(vars))
    else localStorage.removeItem(PALETTE_STORAGE_KEY)
  } catch { /* nincs tároló */ }
}

/** Az oldal legelső rajzolása előtt lefutó script (a <head>-be): visszaállítja az utoljára használt témát. */
export const PALETTE_BOOT_SCRIPT = `try{var v=JSON.parse(localStorage.getItem('${PALETTE_STORAGE_KEY}')||'null');if(v)for(var k in v)document.documentElement.style.setProperty(k,v[k])}catch(e){}`
