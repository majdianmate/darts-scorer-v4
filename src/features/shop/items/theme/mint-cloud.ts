import { defineItem } from '../../lib/define-item'

export default defineItem('theme', {
  id: 'mint-cloud',
  name: 'Mint Cloud',
  rarity: 'EPIC',
  price: 3500,
  description: 'A light-mode theme: soft mint backgrounds, emerald buttons and a coral accent.',
  art: { color: '#10B981', deep: '#047857', accent: '#FB7185', jet: '#0F3B2E', smoke: '#D9F7EA', mode: 'light' },
  order: 15,
})
