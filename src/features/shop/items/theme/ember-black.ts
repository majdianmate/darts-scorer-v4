import { defineItem } from '../../lib/define-item'

export default defineItem('theme', {
  id: 'ember-black',
  name: 'Ember Black',
  rarity: 'LEGENDARY',
  price: 6000,
  description: 'A dark-mode theme: charred brown-black backgrounds, glowing orange buttons and a sky blue accent.',
  art: { color: '#FB923C', deep: '#C2410C', accent: '#38BDF8', jet: '#1C1209', smoke: '#FBF1E3', mode: 'dark' },
  order: 24,
})
