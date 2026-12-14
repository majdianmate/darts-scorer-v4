import { defineItem } from '../../lib/define-item'

export default defineItem('theme', {
  id: 'rose-quartz',
  name: 'Rose Quartz',
  rarity: 'EPIC',
  price: 3900,
  description: 'A light-mode theme: blush pink backgrounds, raspberry buttons and a turquoise accent.',
  art: { color: '#E11D48', deep: '#9F1239', accent: '#2DD4BF', jet: '#3D0F1E', smoke: '#FFE3EA', mode: 'light' },
  order: 21,
})
