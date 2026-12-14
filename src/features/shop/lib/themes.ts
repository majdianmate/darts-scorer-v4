import { ITEMS } from './items'

/**
 * Színtémák: az app három "márkaszínét" cserélik (a jet és a smoke alap marad):
 *  primary = a `--turquoise` (gombok, kiemelések), deep = a `--dark-cyan` (mély árnyalat, fókusz), accent = az `--orange` (warning, meleg akcent).
 * A TELJES témák a jet-et és a smoke-ot is cserélik: dark módban a háttér a jet-ből, light módban a smoke-ból jön (a másik a szöveg).
 * A téma csak a saját felületet színezi. Új téma = egy fájl az `items/theme/` alatt.
 */
export interface Palette {
  primary: string
  deep: string
  accent: string
  /** Teljes témánál: a sötét alap (`--jet`) és a világos alap (`--smoke`). Dark módban a háttér a jet, light módban a smoke. */
  jet?: string
  smoke?: string
}

/** A paletták az `items/theme/` tételeiből készülnek (art.color = primary, art.deep, art.accent): új téma = egy fájl ott. */
export const THEMES: Record<string, Palette> = Object.fromEntries(
  ITEMS.filter((r) => r.type === 'theme').map((r) => [r.id, { primary: r.art.color, deep: r.art.deep ?? r.art.color, accent: r.art.accent ?? r.art.color, jet: r.art.jet, smoke: r.art.smoke }]),
)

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

export const contrast = (a: string, b: string) => {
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
    ...(p.jet && p.smoke ? { '--jet': p.jet, '--smoke': p.smoke } : {}),
    '--primary-foreground': fg,
    '--sidebar-primary-foreground': fg,
  }
}

/** Minden változó, amit egy téma beállíthat (váltáskor ezeket töröljük, hogy egy kisebb téma ne örököljön a nagyobbtól). */
const ALL_VARS = ['--turquoise', '--dark-cyan', '--orange', '--jet', '--smoke', '--primary-foreground', '--sidebar-primary-foreground']

/** Ráteszi a témát a <html>-re (null = az alap színek), és eltárolja, hogy a következő betöltésnél villanás nélkül jöjjön (`persist = false`: csak kipróbálás, nem tárolja). */
export function applyPalette(themeId: string | null | undefined, persist = true): void {
  if (typeof document === 'undefined') return
  const palette = themeId ? THEMES[themeId] : undefined
  const style = document.documentElement.style
  const vars = palette ? paletteVars(palette) : null
  for (const k of ALL_VARS) {
    const v = vars?.[k]
    if (v) style.setProperty(k, v)
    else style.removeProperty(k)
  }
  if (!persist) return // csak kipróbálás: a böngésző nem jegyzi meg
  try {
    if (vars) localStorage.setItem(PALETTE_STORAGE_KEY, JSON.stringify(vars))
    else localStorage.removeItem(PALETTE_STORAGE_KEY)
  } catch { /* nincs tároló */ }
}

/** Az oldal legelső rajzolása előtt lefutó script (a <head>-be): visszaállítja az utoljára használt témát. */
export const PALETTE_BOOT_SCRIPT = `try{var v=JSON.parse(localStorage.getItem('${PALETTE_STORAGE_KEY}')||'null');if(v)for(var k in v)document.documentElement.style.setProperty(k,v[k])}catch(e){}`
