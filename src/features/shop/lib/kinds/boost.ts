import { defineKind } from './define-kind'

/**
 * Fogyóeszköz (mint a pajzs): megvehető, halmozható, nincs slotja. Az XP Boost aktiválása a Darts Pass oldalán / az inventoryban történik
 * (a szabályait lásd: `darts-pass/lib/boost.ts`; a leírásban szereplő számokat az ottani teszt őrzi).
 */
export const boost = defineKind({
  type: 'boost',
  label: 'Boosts',
  singular: 'Boost',
  equippable: false,
  items: [
    {
      id: 'xp-boost',
      name: 'XP Boost',
      rarity: 'RARE',
      price: 250,
      stackable: true,
      description: 'Activate it to earn 50% more pass XP from your matches for 2 hours. Activating another one adds 2 more hours.',
      art: { color: '#F59E0B' },
    },
  ],
})