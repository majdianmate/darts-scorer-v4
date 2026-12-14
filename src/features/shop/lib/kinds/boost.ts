import { defineKind } from './define-kind'

/**
 * Fogyóeszköz (mint a pajzs): megvehető, halmozható, nincs slotja. Az XP Boost aktiválása a Darts Pass oldalán / az inventoryban történik
 * (a szabályait lásd: `darts-pass/lib/boost.ts`; a leírásban szereplő számokat a ott lévő teszt őrzi).
 */
export const boost = defineKind({
  type: 'boost',
  label: 'Boosts',
  singular: 'Boost',
  equippable: false,
})
