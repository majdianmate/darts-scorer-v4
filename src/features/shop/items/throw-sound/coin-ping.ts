import { defineItem } from '../../lib/define-item'

export default defineItem('throwSound', {
  id: 'coin-ping',
  name: 'Coin Ping',
  rarity: 'RARE',
  price: 360,
  description: 'Every throw pays off.',
  art: { color: '#FACC15', audio: '/sounds/throw/coin-ping.mp3' },
  order: 3,
})
