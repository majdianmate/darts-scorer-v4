import { defineKind } from './define-kind'

/**
 * A nagy pontszám-kijelzés (a dobás értéke teljes képernyőn, minden nézőnél). Minden tétel a saját fájljában hordozza a szám stílusát és a
 * beállításait (`fx`: css + cfg); a közös rész (sötétítés, részecskék): components/score-display/. A `confetti` az alapértelmezett
 * (ha nincs felvett tétel): `lib/score-display.ts`.
 */

export const scoreFx = defineKind({
  type: 'scoreFx',
  label: 'Score displays',
  singular: 'Score display',
  check: (r) => (r.fx && r.art.variant && r.art.accent ? undefined : 'a kijelzésnek kell fx (css + cfg), art.variant (a CSS ezt a `data-v` értéket célozza) és art.accent'),
})
