import { defineItem } from '../../lib/define-item'

export default defineItem('theme', {
  id: 'blueberry-punch',
  name: 'Blueberry Punch',
  rarity: 'EPIC',
  price: 1000,
  description: 'Crayola blue with a dragonfruit accent.',
  art: { color: '#2C7BFF', deep: '#1E40AF', accent: '#EC4899' },
  order: 1,
})
