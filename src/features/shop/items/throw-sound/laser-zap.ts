import { defineItem } from '../../lib/define-item'

export default defineItem('throwSound', {
  id: 'laser-zap',
  name: 'Laser Zap',
  rarity: 'RARE',
  price: 400,
  description: 'Pew. Straight at the board.',
  art: { color: '#F472B6', audio: '/sounds/throw/laser-zap.mp3' },
  order: 4,
})
