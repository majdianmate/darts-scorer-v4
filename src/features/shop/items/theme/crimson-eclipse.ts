import { defineItem } from '../../lib/define-item'

export default defineItem('theme', {
  id: 'crimson-eclipse',
  name: 'Crimson Eclipse',
  rarity: 'MYTHIC',
  price: 9000,
  passOnly: true,
  description: 'A dark-mode theme: near-black red backgrounds, blazing crimson buttons and an amber accent.',
  art: { color: '#FF3B5C', deep: '#9F1239', accent: '#FDBA74', jet: '#14070B', smoke: '#FFE9EC', mode: 'dark' },
  order: 25,
})
