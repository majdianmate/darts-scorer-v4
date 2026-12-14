import { KINDS } from './kinds'
import { RARITIES, type Bundle, type ShopItem } from './types'

/** Az `items/` alatti fájlok (egy tétel = egy fájl, a default exportjuk a tétel). Új tétel = új fájl ott, ide nem kell nyúlni. */
const modules = import.meta.glob<{ default: ShopItem }>('../items/**/*.{ts,tsx}', { eager: true })

/** Az "újdonság" sorszáma: a régi tételeken az `order`, az új (sorszám nélküli) tétel a legújabb. */
export const NEWEST = 1_000_000
const kindIndex = new Map<string, number>(KINDS.map((k, n) => [k.type, n]))

/**
 * A SHOP KATALÓGUSA: az `items/` fájljai egy listába szedve. Sorrend: típusonként (a `KINDS` sorrendjében), azon belül a legritkább elöl
 * (Legendary → Epic → Rare → Common), az azonos ritkaságúak a sorszámuk szerint (az új tétel a végén). Az árat a szerver innen veszi (a kliens nem küldhet árat).
 */
export const ITEMS: ShopItem[] = Object.values(modules)
  .map((m) => m.default)
  .sort(
    (a, b) =>
      (kindIndex.get(a.type) ?? 0) - (kindIndex.get(b.type) ?? 0) ||
      RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity) ||
      (a.order ?? NEWEST) - (b.order ?? NEWEST) ||
      a.id.localeCompare(b.id),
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
