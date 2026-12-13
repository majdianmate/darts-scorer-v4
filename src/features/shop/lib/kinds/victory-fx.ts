import { defineKind } from './define-kind'

export const victoryFx = defineKind({
  type: 'victoryFx',
  label: 'Victory effects',
  singular: 'Victory effect',
  items: [
    // Victory effektek (a meccs megnyerésekor)
    { id: 'confetti-pop', name: 'Confetti Pop', rarity: 'COMMON', price: 150, description: 'A confetti shower in your team colours when you finish the match.', art: { color: '#FACC15', label: 'WINNER' } },
    { id: 'champion-stand', name: 'Champion Stand', rarity: 'RARE', price: 400, description: 'Spotlights and a podium, with you on top.', art: { color: '#14B8A6', label: 'WINNER' } },
    { id: 'dart-storm', name: 'Dart Storm', rarity: 'EPIC', price: 1200, description: 'Six darts hit the board, the screen shakes, the winner slams in.', art: { color: '#EF4444', label: 'WINNER' } },
    { id: 'golden-hour', name: 'Golden Hour', rarity: 'LEGENDARY', price: 2700, description: 'Golden rays, drifting gold dust and a crown dropping onto your win.', art: { color: '#FBBF24', label: 'WINNER' } },
    { id: 'crimson-reign', name: 'Crimson Reign', rarity: 'MYTHIC', price: 6000, passOnly: true, description: 'The screen floods crimson, blades slash across it and embers rise as your name lands.', art: { color: '#E11D48', label: 'WINNER' } },
  ],
})