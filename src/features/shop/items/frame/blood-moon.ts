import { defineItem } from '../../lib/define-item'

export default defineItem('frame', {
  id: 'blood-moon',
  name: 'Blood Moon',
  rarity: 'MYTHIC',
  price: 6000,
  passOnly: true,
  description: 'A dark ring with crimson light circling it and a heartbeat glow.',
  art: { color: '#E11D48', accent: '#FDA4B4', variant: 'crimson' },
  order: 24,
})
