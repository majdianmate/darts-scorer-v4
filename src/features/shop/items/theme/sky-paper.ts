import { defineItem } from '../../lib/define-item'

export default defineItem('theme', {
  id: 'sky-paper',
  name: 'Sky Paper',
  rarity: 'LEGENDARY',
  price: 5400,
  description: 'A light-mode theme: pale sky backgrounds, ocean blue buttons and an orange accent.',
  art: { color: '#0EA5E9', deep: '#0369A1', accent: '#FB923C', jet: '#0C2D48', smoke: '#DDF1FF', mode: 'light' },
  order: 22,
})
