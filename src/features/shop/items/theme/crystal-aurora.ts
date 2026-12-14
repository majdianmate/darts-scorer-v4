import { defineItem } from '../../lib/define-item'

export default defineItem('theme', {
  id: 'crystal-aurora',
  name: 'Crystal Aurora',
  rarity: 'MYTHIC',
  price: 9000,
  passOnly: true,
  description: 'A dark-mode theme: deep violet-night backgrounds, glowing pink buttons and a baby blue accent.',
  art: { color: '#F9A8D4', deep: '#C0267A', accent: '#7DD3FC', jet: '#140B2B', smoke: '#F4EDFF', mode: 'dark' },
})
