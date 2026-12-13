import { defineKind } from './define-kind'

/** Fogyóeszköz: megvehető (halmozható), de nincs slotja, nem "veszed fel". */
export const shield = defineKind({
  type: 'shield',
  label: 'Shields',
  singular: 'Shield',
  equippable: false,
  items: [
    {
      id: 'elo-shield',
      name: 'ELO Shield',
      rarity: 'RARE',
      price: 300,
      stackable: true,
      description: 'Use before the first dart of a ranked match. Cancels your ELO loss if you lose. Gone after the match, win or lose.',
      art: { color: '#0F9488' },
    },
  ],
})
