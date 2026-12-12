import type { Bundle, ShopItem } from './types'

/**
 * A SHOP KATALÓGUSA. Új tétel = új sor; az UI, a vásárlás és a felvétel ebből dolgozik. Az árat a szerver innen veszi
 * (a kliens nem küldhet árat). Az itt lévő tételek helyőrzők: a valódi tervek jönnek, az `art.src` kapja a képet.
 */
export const ITEMS: ShopItem[] = [
  // Avatar keretek: 6 stílus × 4 színváltozat (variant: lásd FRAME_VARIANTS; az Epic és a Legendary animált)
  // Steel Rim család (sima keret)
  { id: 'steel-rim', type: 'frame', name: 'Steel Rim', rarity: 'COMMON', price: 120, art: { color: '#9CA3AF', variant: 'solid' } },
  { id: 'gunmetal-rim', type: 'frame', name: 'Gunmetal Rim', rarity: 'COMMON', price: 120, art: { color: '#475569', variant: 'solid' } },
  { id: 'chrome-rim', type: 'frame', name: 'Chrome Rim', rarity: 'COMMON', price: 140, art: { color: '#E5E7EB', variant: 'solid' } },
  { id: 'midnight-rim', type: 'frame', name: 'Midnight Rim', rarity: 'COMMON', price: 140, art: { color: '#1E40AF', variant: 'solid' } },
  // Teal Band család (dupla keret)
  { id: 'teal-band', type: 'frame', name: 'Teal Band', rarity: 'COMMON', price: 160, art: { color: '#2DD4BF', accent: '#0F766E', variant: 'double' } },
  { id: 'ocean-band', type: 'frame', name: 'Ocean Band', rarity: 'COMMON', price: 160, art: { color: '#38BDF8', accent: '#075985', variant: 'double' } },
  { id: 'lime-band', type: 'frame', name: 'Lime Band', rarity: 'COMMON', price: 170, art: { color: '#A3E635', accent: '#3F6212', variant: 'double' } },
  { id: 'rose-band', type: 'frame', name: 'Rose Band', rarity: 'COMMON', price: 170, art: { color: '#FB7185', accent: '#9F1239', variant: 'double' } },
  // Pub Brass család (fémes dupla keret)
  { id: 'pub-brass', type: 'frame', name: 'Pub Brass', rarity: 'RARE', price: 480, art: { color: '#B45309', accent: '#FCD34D', variant: 'double' } },
  { id: 'pub-copper', type: 'frame', name: 'Pub Copper', rarity: 'RARE', price: 480, art: { color: '#C2410C', accent: '#FDBA74', variant: 'double' } },
  { id: 'pub-pewter', type: 'frame', name: 'Pub Pewter', rarity: 'RARE', price: 450, art: { color: '#64748B', accent: '#E2E8F0', variant: 'double' } },
  { id: 'pub-emerald', type: 'frame', name: 'Pub Emerald', rarity: 'RARE', price: 520, art: { color: '#047857', accent: '#6EE7B7', variant: 'double' } },
  // Hot Checkout család (izzó, pulzáló)
  { id: 'hot-checkout', type: 'frame', name: 'Hot Checkout', rarity: 'EPIC', price: 1100, art: { color: '#F97316', accent: '#EF4444', variant: 'glow' } },
  { id: 'cold-checkout', type: 'frame', name: 'Cold Checkout', rarity: 'EPIC', price: 1100, art: { color: '#38BDF8', accent: '#6366F1', variant: 'glow' } },
  { id: 'toxic-checkout', type: 'frame', name: 'Toxic Checkout', rarity: 'EPIC', price: 1150, art: { color: '#84CC16', accent: '#22C55E', variant: 'glow' } },
  { id: 'pink-checkout', type: 'frame', name: 'Pink Checkout', rarity: 'EPIC', price: 1150, art: { color: '#EC4899', accent: '#F43F5E', variant: 'glow' } },
  // Ultraviolet család (forgó színátmenet)
  { id: 'ultraviolet', type: 'frame', name: 'Ultraviolet', rarity: 'EPIC', price: 1200, art: { color: '#8B5CF6', accent: '#F472B6', variant: 'spin' } },
  { id: 'infrared', type: 'frame', name: 'Infrared', rarity: 'EPIC', price: 1200, art: { color: '#EF4444', accent: '#F59E0B', variant: 'spin' } },
  { id: 'aurora', type: 'frame', name: 'Aurora', rarity: 'EPIC', price: 1300, art: { color: '#2DD4BF', accent: '#8B5CF6', variant: 'spin' } },
  { id: 'lagoon', type: 'frame', name: 'Lagoon', rarity: 'EPIC', price: 1300, art: { color: '#38BDF8', accent: '#22C55E', variant: 'spin' } },
  // Bullseye Crown család (korona, arany ragyogás)
  { id: 'bullseye-crown', type: 'frame', name: 'Bullseye Crown', rarity: 'LEGENDARY', price: 3200, art: { color: '#F59E0B', accent: '#FDE68A', variant: 'crown' } },
  { id: 'platinum-crown', type: 'frame', name: 'Platinum Crown', rarity: 'LEGENDARY', price: 3200, art: { color: '#CBD5E1', accent: '#F8FAFC', variant: 'crown' } },
  { id: 'ruby-crown', type: 'frame', name: 'Ruby Crown', rarity: 'LEGENDARY', price: 3400, art: { color: '#DC2626', accent: '#FCA5A5', variant: 'crown' } },
  { id: 'emerald-crown', type: 'frame', name: 'Emerald Crown', rarity: 'LEGENDARY', price: 3400, art: { color: '#059669', accent: '#6EE7B7', variant: 'crown' } },

  // Címkék a név alatt: poénos / másokra utaló, NEM teljesítmény-jellegű (azok később achievementek lesznek)
  { id: 'sponsored-by-mum', type: 'tag', name: 'Sponsored by Mum', rarity: 'COMMON', price: 100, art: { color: '#F9A8D4', label: 'SPONSORED BY MUM', variant: 'plain', glyph: 'heart' } },
  { id: 'blame-gary', type: 'tag', name: 'Blame Gary', rarity: 'COMMON', price: 110, art: { color: '#FCD34D', label: 'BLAME GARY', variant: 'plain' } },
  { id: 'my-mate-says-hi', type: 'tag', name: 'My Mate Says Hi', rarity: 'COMMON', price: 120, art: { color: '#D9B98A', label: 'MY MATE SAYS HI', variant: 'outline' } },
  { id: 'drunk-uncle-tony', type: 'tag', name: 'Drunk Uncle Tony', rarity: 'COMMON', price: 130, art: { color: '#A3E635', label: 'DRUNK UNCLE TONY', variant: 'plain', glyph: 'beer' } },
  { id: 'board-was-moved', type: 'tag', name: 'Board Was Moved', rarity: 'COMMON', price: 140, art: { color: '#38BDF8', label: 'BOARD WAS MOVED', variant: 'outline' } },
  { id: 'not-the-nuke', type: 'tag', name: 'Not The Nuke', rarity: 'RARE', price: 380, art: { color: '#F87171', label: 'NOT THE NUKE', variant: 'plain', glyph: 'bolt' } },
  { id: 'bully-ish-boy', type: 'tag', name: 'Bully-ish Boy', rarity: 'RARE', price: 400, art: { color: '#60A5FA', label: 'BULLY-ISH BOY', variant: 'plain', glyph: 'bullseye' } },
  { id: 'almost-barney', type: 'tag', name: 'Almost Barney', rarity: 'RARE', price: 420, art: { color: '#FB923C', label: 'ALMOST BARNEY', variant: 'plain', glyph: 'star' } },
  { id: 'snakebites-cousin', type: 'tag', name: "Snakebite's Cousin", rarity: 'RARE', price: 450, art: { color: '#4ADE80', label: "SNAKEBITE'S COUSIN", variant: 'plain' } },
  { id: 'the-power-ish', type: 'tag', name: 'The Power-ish', rarity: 'EPIC', price: 950, art: { color: '#8B5CF6', accent: '#EC4899', label: 'THE POWER-ISH', variant: 'gradient', glyph: 'bolt' } },
  { id: 'mighty-ish-mike', type: 'tag', name: 'Mighty-ish Mike', rarity: 'EPIC', price: 1000, art: { color: '#38BDF8', accent: '#6366F1', label: 'MIGHTY-ISH MIKE', variant: 'shimmer', glyph: 'trophy' } },
  { id: 'the-landlord', type: 'tag', name: 'The Landlord', rarity: 'LEGENDARY', price: 2800, art: { color: '#F59E0B', accent: '#FDE68A', label: 'THE LANDLORD', variant: 'shimmer', glyph: 'crown' } },

  // Dart flightok (a végleges modell / kép az art.src-be jön)

  // Score effektek (a körbeküldés utáni felvillanás)

  // Victory effektek (a meccs megnyerésekor)
  { id: 'confetti-pop', type: 'victoryFx', name: 'Confetti Pop', rarity: 'COMMON', price: 150, description: 'A confetti shower in your team colours when you finish the match.', art: { color: '#FACC15', label: 'WINNER' } },
  { id: 'champion-stand', type: 'victoryFx', name: 'Champion Stand', rarity: 'RARE', price: 400, description: 'Spotlights and a podium, with you on top.', art: { color: '#14B8A6', label: 'WINNER' } },
  { id: 'dart-storm', type: 'victoryFx', name: 'Dart Storm', rarity: 'EPIC', price: 1200, description: 'Six darts hit the board, the screen shakes, the winner slams in.', art: { color: '#EF4444', label: 'WINNER' } },
  { id: 'golden-hour', type: 'victoryFx', name: 'Golden Hour', rarity: 'LEGENDARY', price: 2700, description: 'Golden rays, drifting gold dust and a crown dropping onto your win.', art: { color: '#FBBF24', label: 'WINNER' } },


  // Dobás-hangok (a sima dobás után szólnak; a fájlok a public/sounds/throw alatt, kódból szintetizált saját hangok)
  { id: 'soft-tick', type: 'throwSound', name: 'Soft Tick', rarity: 'COMMON', price: 100, description: 'A tiny, clean tick on every throw.', art: { color: '#9CA3AF', audio: '/sounds/throw/soft-tick.mp3' } },
  { id: 'blip-up', type: 'throwSound', name: 'Blip Up', rarity: 'COMMON', price: 130, description: 'A quick rising blip.', art: { color: '#38BDF8', audio: '/sounds/throw/blip-up.mp3' } },
  { id: 'dart-thud', type: 'throwSound', name: 'Dart Thud', rarity: 'COMMON', price: 160, description: 'The satisfying thud of a dart hitting the board.', art: { color: '#A16207', audio: '/sounds/throw/dart-thud.mp3' } },
  { id: 'coin-ping', type: 'throwSound', name: 'Coin Ping', rarity: 'RARE', price: 360, description: 'Every throw pays off.', art: { color: '#FACC15', audio: '/sounds/throw/coin-ping.mp3' } },
  { id: 'laser-zap', type: 'throwSound', name: 'Laser Zap', rarity: 'RARE', price: 400, description: 'Pew. Straight at the board.', art: { color: '#F472B6', audio: '/sounds/throw/laser-zap.mp3' } },
  { id: 'crystal-chime', type: 'throwSound', name: 'Crystal Chime', rarity: 'EPIC', price: 900, description: 'A glassy, ringing chime.', art: { color: '#2DD4BF', audio: '/sounds/throw/crystal-chime.mp3' } },

  // Témák
  { id: 'garden-party', type: 'theme', name: 'Garden Party', rarity: 'RARE', price: 450, description: 'Mint green with a pumpkin spice accent.', art: { color: '#10B981', accent: '#F97316' } },
  { id: 'blueberry-punch', type: 'theme', name: 'Blueberry Punch', rarity: 'EPIC', price: 1000, description: 'Crayola blue with a dragonfruit accent.', art: { color: '#2C7BFF', accent: '#EC4899' } },
  { id: 'red-velvet', type: 'theme', name: 'Red Velvet', rarity: 'EPIC', price: 1000, description: 'Bubblegum and amaranth with a turquoise accent.', art: { color: '#FB7185', accent: '#06B6D4' } },

  // Fogyóeszköz
  {
    id: 'elo-shield',
    type: 'shield',
    name: 'ELO Shield',
    rarity: 'RARE',
    price: 300,
    stackable: true,
    description: 'Use before the first dart of a ranked match. Cancels your ELO loss if you lose. Gone after the match, win or lose.',
    art: { color: '#0F9488' },
  },
]

/** Bundle-ök: a tételek összárának 80%-án (lásd `bundlePrice`). */
export const BUNDLES: Bundle[] = [
  { id: 'starter-kit', name: 'Starter Kit', itemIds: ['steel-rim', 'sponsored-by-mum', 'standard-black', 'pulse'] },
  { id: 'neon-nights', name: 'Neon Nights', itemIds: ['ultraviolet', 'the-power-ish', 'ember'] },
  { id: 'legend-pack', name: 'Legend Pack', itemIds: ['bullseye-crown', 'the-landlord', 'solar-flare', 'golden-hour'] },
]
