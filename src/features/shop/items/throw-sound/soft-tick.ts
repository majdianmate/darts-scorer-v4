import { defineItem } from '../../lib/define-item'

export default defineItem('throwSound', {
  id: 'soft-tick',
  name: 'Soft Tick',
  rarity: 'COMMON',
  price: 100,
  description: 'A tiny, clean tick on every throw.',
  art: { color: '#9CA3AF', audio: '/sounds/throw/soft-tick.mp3' },
  order: 0,
})
