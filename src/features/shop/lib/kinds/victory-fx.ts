import { defineKind } from './define-kind'

/**
 * Victory effekt: a meccs megnyerésekor a nyertes bevonulása teljes képernyőn. Minden tétel a saját fájljában hordozza a teljes jelenetét és a CSS-ét
 * (`fx`: Scene + css + delay); a közös építőelemek (sötétítés, bélyeg): components/victory/victory-parts.tsx.
 */
export const victoryFx = defineKind({
  type: 'victoryFx',
  label: 'Victory effects',
  singular: 'Victory effect',
  check: (r) => (r.fx ? undefined : 'a victory effektnek kell fx (Scene + css + delay)'),
})
