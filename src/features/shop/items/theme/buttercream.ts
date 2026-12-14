import { defineItem } from '../../lib/define-item'

export default defineItem('theme', {
  id: 'buttercream',
  name: 'Buttercream',
  rarity: 'LEGENDARY',
  price: 5000,
  description: 'A light-mode theme: warm cream backgrounds, amber buttons and a sky blue accent.',
  art: { color: '#D97706', deep: '#92400E', accent: '#38BDF8', jet: '#3B2A12', smoke: '#FFF1BF', mode: 'light' },
  order: 16,
})
