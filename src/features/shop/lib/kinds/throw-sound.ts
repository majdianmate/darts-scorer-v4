import { defineKind } from './define-kind'

export const throwSound = defineKind({
  type: 'throwSound',
  label: 'Throw sounds',
  singular: 'Throw sound',
  check: (r) => (/^\/sounds\/throw\/.+\.mp3$/.test(r.art.audio ?? '') ? undefined : 'a hangnak kell art.audio (/sounds/throw/<név>.mp3)'),
  items: [
    // Dobás-hangok (a sima dobás után szólnak; a fájlok a public/sounds/throw alatt, kódból szintetizált saját hangok)
    { id: 'soft-tick', name: 'Soft Tick', rarity: 'COMMON', price: 100, description: 'A tiny, clean tick on every throw.', art: { color: '#9CA3AF', audio: '/sounds/throw/soft-tick.mp3' } },
    { id: 'blip-up', name: 'Blip Up', rarity: 'COMMON', price: 130, description: 'A quick rising blip.', art: { color: '#38BDF8', audio: '/sounds/throw/blip-up.mp3' } },
    { id: 'dart-thud', name: 'Dart Thud', rarity: 'COMMON', price: 160, description: 'The satisfying thud of a dart hitting the board.', art: { color: '#A16207', audio: '/sounds/throw/dart-thud.mp3' } },
    { id: 'coin-ping', name: 'Coin Ping', rarity: 'RARE', price: 360, description: 'Every throw pays off.', art: { color: '#FACC15', audio: '/sounds/throw/coin-ping.mp3' } },
    { id: 'laser-zap', name: 'Laser Zap', rarity: 'RARE', price: 400, description: 'Pew. Straight at the board.', art: { color: '#F472B6', audio: '/sounds/throw/laser-zap.mp3' } },
    { id: 'crystal-chime', name: 'Crystal Chime', rarity: 'EPIC', price: 900, description: 'A glassy, ringing chime.', art: { color: '#2DD4BF', audio: '/sounds/throw/crystal-chime.mp3' } },
  ],
})
