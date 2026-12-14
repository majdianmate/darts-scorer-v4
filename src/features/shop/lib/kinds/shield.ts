import { defineKind } from './define-kind'

/** Fogyóeszköz: megvehető (halmozható), de nincs slotja, nem "veszed fel". */
export const shield = defineKind({
  type: 'shield',
  label: 'Shields',
  singular: 'Shield',
  equippable: false,
})
