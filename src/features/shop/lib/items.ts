import { KINDS } from './kinds'
import { RARITIES, type Bundle, type ShopItem } from './types'

/**
 * A SHOP KATALÓGUSA: a `kinds/` alatti fájlok tételei egy listába szedve (típusonként a fájl sorrendjében). Új tételt a típusa
 * fájljába kell írni (egy sor), ide nem kell nyúlni. Az árat a szerver innen veszi (a kliens nem küldhet árat).
 */
export const ITEMS: ShopItem[] = KINDS.flatMap((k) =>
  k.items
    .map((row): ShopItem => ({ ...row, type: k.type }))
    // Típuson belül a legritkább elöl (Legendary → Epic → Rare → Common); az azonos ritkaságúak a fájl sorrendjében maradnak
    .sort((a, b) => RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity)),
)

/** A shopban látható tételek: a pass-exkluzív (Mythic) tételek nincsenek köztük. */
export const SHOP_ITEMS: ShopItem[] = ITEMS.filter((i) => !i.passOnly)

/**
 * Bundle-ök: a tételek összárának 80%-án (lásd `bundlePrice`). Új bundle = egy sor: azonosító, név, a tételek azonosítói.
 * Sorrend a shopban: olcsótól a drágáig. Egy bundle-ben típusonként egy tétel van, így az egész csomag egyszerre felvehető.
 */
export const BUNDLES: Bundle[] = [
  { id: 'starter-kit', name: 'Starter Kit', itemIds: ['steel-rim', 'sponsored-by-mum', 'standard-black', 'pulse'] },
  { id: 'candy-shop', name: 'Candy Shop', itemIds: ['studs-candy', 'tag-pizza-night', 'pixel-pop', 'blip-up', 'confetti-pop', 'bubblegum'] },
  { id: 'lucky-draw', name: 'Lucky Draw', itemIds: ['floor-green', 'tag-clover-club', 'slam-dunk', 'coin-ping', 'lime-soda'] },
  { id: 'pub-night', name: 'Pub Night', itemIds: ['pub-brass', 'tag-pub-royalty', 'chalkboard', 'dart-thud', 'mocha'] },
  { id: 'neon-nights', name: 'Neon Nights', itemIds: ['ultraviolet', 'the-power-ish', 'ember'] },
  { id: 'glitch-mode', name: 'Glitch Mode', itemIds: ['glitch-teal', 'tag-oche-glitch', 'glitch-score', 'laser-zap', 'electric-indigo'] },
  { id: 'deep-freeze', name: 'Deep Freeze', itemIds: ['glint-silver', 'tag-ice-veins-ish', 'frostbite', 'soft-tick', 'arctic'] },
  { id: 'midnight-club', name: 'Midnight Club', itemIds: ['glint-obsidian', 'tag-midnight-thrower', 'frostbite', 'crystal-chime', 'deep-space'] },
  { id: 'legend-pack', name: 'Legend Pack', itemIds: ['bullseye-crown', 'the-landlord', 'solar-flare', 'golden-hour'] },
  { id: 'inferno', name: 'Inferno', itemIds: ['flame-inferno', 'tag-hall-of-flame', 'ember', 'dart-storm', 'ember-black'] },
  { id: 'royal-court', name: 'Royal Court', itemIds: ['platinum-crown', 'tag-oche-deity', 'thunder-strike', 'golden-hour', 'royal-velvet'] },
]