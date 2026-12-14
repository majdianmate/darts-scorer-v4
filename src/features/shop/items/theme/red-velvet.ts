import { defineItem } from '../../lib/define-item'

export default defineItem('theme', {
  id: 'red-velvet',
  name: 'Red Velvet',
  rarity: 'EPIC',
  price: 1000,
  description: 'Bubblegum and amaranth with a turquoise accent.',
  art: { color: '#FB7185', deep: '#E11D48', accent: '#06B6D4' },
  order: 2,
})
