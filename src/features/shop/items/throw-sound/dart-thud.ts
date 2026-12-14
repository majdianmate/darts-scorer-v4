import { defineItem } from '../../lib/define-item'

export default defineItem('throwSound', {
  id: 'dart-thud',
  name: 'Dart Thud',
  rarity: 'COMMON',
  price: 160,
  description: 'The satisfying thud of a dart hitting the board.',
  art: { color: '#A16207', audio: '/sounds/throw/dart-thud.mp3' },
  order: 2,
})
