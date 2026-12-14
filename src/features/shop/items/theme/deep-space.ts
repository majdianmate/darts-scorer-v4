import { defineItem } from '../../lib/define-item'

export default defineItem('theme', {
  id: 'deep-space',
  name: 'Deep Space',
  rarity: 'EPIC',
  price: 3600,
  description: 'A dark-mode theme: deep navy backgrounds, sky blue buttons and a pink accent.',
  art: { color: '#60A5FA', deep: '#1D4ED8', accent: '#F472B6', jet: '#0B1B3A', smoke: '#E8EEF9', mode: 'dark' },
  order: 14,
})
