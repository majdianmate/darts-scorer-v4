import { defineKind } from './define-kind'

const HEX = /^#[0-9A-F]{6}$/i

/**
 * Színtéma: az app három márkaszínét cseréli (art.color = primary, art.deep = mély árnyalat, art.accent = elütő akcent).
 * TELJES téma: az art.jet és art.smoke is meg van adva (a hátterek és a szövegek): dark módban a háttér a jet, light módban a smoke.
 * Ezek a "Dark-mode" / "Light-mode" témák (art.mode: ott látszanak a legjobban). Új téma = egy fájl az `items/theme/` alatt, a paletta ebből készül (lásd lib/themes.ts).
 */
export const theme = defineKind({
  type: 'theme',
  label: 'Themes',
  singular: 'Theme',
  check: (r) => {
    if (![r.art.color, r.art.deep, r.art.accent].every((c) => c && HEX.test(c))) return 'a témának kell art.color, art.deep és art.accent (#RRGGBB)'
    const full = [r.art.jet, r.art.smoke, r.art.mode]
    if (full.some(Boolean) && !(HEX.test(r.art.jet ?? '') && HEX.test(r.art.smoke ?? '') && r.art.mode)) return 'a teljes témának kell art.jet, art.smoke (#RRGGBB) és art.mode (light / dark)'
  },
})
