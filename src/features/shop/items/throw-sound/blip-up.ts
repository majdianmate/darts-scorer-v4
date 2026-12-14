import { defineItem } from '../../lib/define-item'

export default defineItem('throwSound', {
  id: 'blip-up',
  name: 'Blip Up',
  rarity: 'COMMON',
  price: 130,
  description: 'A quick rising blip.',
  art: { color: '#38BDF8', audio: '/sounds/throw/blip-up.mp3' },
  order: 1,
})
