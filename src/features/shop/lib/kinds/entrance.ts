import { defineKind } from './define-kind'
import { isEntrance } from '../entrance'

/**
 * Belépő animáció: a meccs elején, mielőtt az első dobás megtörténne, a játékos "bevonul" (mint a darts walk-on).
 * Mindenki látja, aki a meccset nézi. A megvalósítás: `components/entrance/` (egy id = egy megvalósítás, lásd `lib/entrance.ts`).
 * Új belépő = egy id a `lib/entrance.ts`-ben + egy sor ide + egy ág az overlayben.
 */
export const entrance = defineKind({
  type: 'entrance',
  label: 'Entrance animations',
  singular: 'Entrance animation',
  check: (r) => (isEntrance(r.id) ? undefined : 'a belépő id-jához kell megvalósítás (lib/entrance.ts)'),
  items: [
    { id: 'spotlight-walk', name: 'Spotlight Walk', rarity: 'COMMON', price: 150, description: 'A spotlight swings onto the oche and your name walks in under it.', art: { color: '#FACC15', label: 'ENTERS' } },
    { id: 'board-slam', name: 'Board Slam', rarity: 'RARE', price: 400, description: 'Dartboard rings zoom in, your name slams down and the screen shakes.', art: { color: '#14B8A6', label: 'ENTERS' } },
    { id: 'neon-run', name: 'Neon Run', rarity: 'EPIC', price: 1200, description: 'Neon lines sweep across the screen and your name flickers on like a sign.', art: { color: '#A855F7', label: 'ENTERS' } },
    { id: 'crimson-walk-on', name: 'Crimson Walk-On', rarity: 'MYTHIC', price: 6000, passOnly: true, description: 'Crimson doors swing open, a spotlight drops and your name walks onto the stage in a cloud of embers.', art: { color: '#E11D48', label: 'ENTERS' } },
  ],
})