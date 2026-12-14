import { defineKind } from './define-kind'

/**
 * Belépő animáció: a meccs elején, mielőtt az első dobás megtörténne, a játékos "bevonul" (mint a darts walk-on).
 * Mindenki látja, aki a meccset nézi. Minden tétel a saját fájljában hordozza a teljes jelenetét és a CSS-ét (`fx`: Scene + css); a közös építőelemek (tábla, sötétítés): components/entrance/entrance-parts.tsx.
 */
export const entrance = defineKind({
  type: 'entrance',
  label: 'Entrance animations',
  singular: 'Entrance animation',
  check: (r) => (r.fx ? undefined : 'a belépőnek kell fx (Scene + css)'),
})
