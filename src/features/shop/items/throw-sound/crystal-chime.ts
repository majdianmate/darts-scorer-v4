import { defineItem } from '../../lib/define-item'

export default defineItem('throwSound', {
  id: 'crystal-chime',
  name: 'Crystal Chime',
  rarity: 'EPIC',
  price: 900,
  description: 'A glassy, ringing chime.',
  art: { color: '#2DD4BF', audio: '/sounds/throw/crystal-chime.mp3' },
  order: 5,
})
