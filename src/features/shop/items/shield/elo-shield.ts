import { defineItem } from '../../lib/define-item'

export default defineItem('shield', {
  id: 'elo-shield',
  name: 'ELO Shield',
  rarity: 'RARE',
  price: 300,
  stackable: true,
  description: 'Use before the first dart of a ranked match. Cancels your ELO loss if you lose. Gone after the match, win or lose.',
  art: { color: '#0F9488' },
  order: 0,
})
