import { defineKind, type ItemRow } from './define-kind'
import type { Rarity } from '../types'

/** A címke megjelenési módja (a CSS-t lásd: components/kinds/tag.css). */
export const TAG_VARIANTS = ['plain', 'outline', 'gradient', 'shimmer', 'neon', 'stamp', 'ribbon', 'rainbow', 'glitch', 'crimson'] as const
export type TagVariant = (typeof TAG_VARIANTS)[number]

/** A címke ikonjai (lucide, lásd lib/glyphs.ts). */
export const GLYPH_KEYS = ['bullseye', 'flame', 'crown', 'star', 'bolt', 'trophy', 'heart', 'beer', 'skull', 'ghost', 'coffee', 'pizza', 'rocket', 'clover', 'gem', 'snowflake', 'sun', 'moon', 'cat', 'dice', 'music', 'swords', 'shield'] as const
export type GlyphKey = (typeof GLYPH_KEYS)[number]

type TagRow = [id: string, name: string, price: number, color: string, glyph?: GlyphKey, accent?: string]

/** Egy család: ugyanaz a változat és ritkaság. A felirat a tétel neve nagybetűvel. Címke: poénos szöveg, NEM teljesítmény-jellegű. */
const family = (rarity: Rarity, variant: TagVariant, rows: TagRow[]): ItemRow[] =>
  rows.map(([id, name, price, color, glyph, accent]) => ({ id, name, rarity, price, art: { color, accent, label: name.toUpperCase(), variant, glyph } }))

export const tag = defineKind({
  type: 'tag',
  label: 'Name tags',
  singular: 'Tag',
  check: (r) => {
    if (!TAG_VARIANTS.includes(r.art.variant as TagVariant)) return `ismeretlen címke-változat: ${String(r.art.variant)}`
    if (r.art.glyph && !GLYPH_KEYS.includes(r.art.glyph)) return `ismeretlen ikon: ${r.art.glyph}`
  },
  items: [
    // ── Egyedi sorok ──
    // Címkék a név alatt: poénos / másokra utaló, NEM teljesítmény-jellegű (azok később achievementek lesznek)
    { id: 'sponsored-by-mum', name: 'Sponsored by Mum', rarity: 'COMMON', price: 100, art: { color: '#F9A8D4', label: 'SPONSORED BY MUM', variant: 'plain', glyph: 'heart' } },
    { id: 'blame-gary', name: 'Blame Gary', rarity: 'COMMON', price: 110, art: { color: '#FCD34D', label: 'BLAME GARY', variant: 'plain' } },
    { id: 'my-mate-says-hi', name: 'My Mate Says Hi', rarity: 'COMMON', price: 120, art: { color: '#D9B98A', label: 'MY MATE SAYS HI', variant: 'outline' } },
    { id: 'drunk-uncle-tony', name: 'Drunk Uncle Tony', rarity: 'COMMON', price: 130, art: { color: '#A3E635', label: 'DRUNK UNCLE TONY', variant: 'plain', glyph: 'beer' } },
    { id: 'board-was-moved', name: 'Board Was Moved', rarity: 'COMMON', price: 140, art: { color: '#38BDF8', label: 'BOARD WAS MOVED', variant: 'outline' } },
    { id: 'not-the-nuke', name: 'Not The Nuke', rarity: 'RARE', price: 380, art: { color: '#F87171', label: 'NOT THE NUKE', variant: 'plain', glyph: 'bolt' } },
    { id: 'bully-ish-boy', name: 'Bully-ish Boy', rarity: 'RARE', price: 400, art: { color: '#60A5FA', label: 'BULLY-ISH BOY', variant: 'plain', glyph: 'bullseye' } },
    { id: 'almost-barney', name: 'Almost Barney', rarity: 'RARE', price: 420, art: { color: '#FB923C', label: 'ALMOST BARNEY', variant: 'plain', glyph: 'star' } },
    { id: 'snakebites-cousin', name: "Snakebite's Cousin", rarity: 'RARE', price: 450, art: { color: '#4ADE80', label: "SNAKEBITE'S COUSIN", variant: 'plain' } },
    { id: 'the-power-ish', name: 'The Power-ish', rarity: 'EPIC', price: 950, art: { color: '#8B5CF6', accent: '#EC4899', label: 'THE POWER-ISH', variant: 'gradient', glyph: 'bolt' } },
    { id: 'mighty-ish-mike', name: 'Mighty-ish Mike', rarity: 'EPIC', price: 1000, art: { color: '#38BDF8', accent: '#6366F1', label: 'MIGHTY-ISH MIKE', variant: 'shimmer', glyph: 'trophy' } },
    { id: 'the-landlord', name: 'The Landlord', rarity: 'LEGENDARY', price: 2800, art: { color: '#F59E0B', accent: '#FDE68A', label: 'THE LANDLORD', variant: 'shimmer', glyph: 'crown' } },

    // ── Mythic (csak passból) ──
    { id: 'crimson-sovereign', name: 'Crimson Sovereign', rarity: 'MYTHIC', price: 6000, passOnly: true, art: { color: '#E11D48', accent: '#7F1226', label: 'CRIMSON SOVEREIGN', variant: 'crimson', glyph: 'crown' } },

    // ── Családok ──
    ...family('COMMON', 'plain', [
      ['tag-one-more-leg', 'Just One More Leg', 110, '#FDBA74', 'coffee'],
      ['tag-pint-in-hand', 'Pint In Hand', 120, '#FCD34D', 'beer'],
      ['tag-bar-tab', 'Bar Tab Is Open', 130, '#86EFAC', 'beer'],
      ['tag-playing-socks', 'Playing In Socks', 110, '#C4B5FD'],
      ['tag-free-parking', 'Free Parking', 100, '#7DD3FC'],
      ['tag-wall-is-fine', 'Wall Is Fine', 120, '#FCA5A5'],
      ['tag-pizza-night', 'Pizza Night', 130, '#FDBA74', 'pizza'],
    ]),
    ...family('COMMON', 'outline', [
      ['tag-left-ish', 'Throws Left-Ish', 110, '#93C5FD'],
      ['tag-chalk-mine', 'Chalk Is Mine', 120, '#E5E7EB'],
      ['tag-not-my-board', 'Not My Board', 130, '#F9A8D4'],
      ['tag-ask-darts', 'Ask Me About Darts', 140, '#5EEAD4', 'bullseye'],
      ['tag-quiz-champ', 'Pub Quiz Champion', 150, '#FDE047', 'trophy'],
      ['tag-byo-darts', 'Bring Your Own Darts', 140, '#A5B4FC', 'dice'],
    ]),
    ...family('COMMON', 'stamp', [
      ['tag-never-wrong', 'Never Wrong, Just Aiming', 170, '#F87171'],
      ['tag-practising-honest', 'Practising, Honest', 160, '#34D399'],
      ['tag-lucky-shirt', 'Lucky Shirt', 150, '#FBBF24', 'star'],
      ['tag-cat-approved', 'Cat Approved', 160, '#A78BFA', 'cat'],
    ]),
    ...family('RARE', 'ribbon', [
      ['tag-triple-twenty-ish', 'Triple Twenty-ish', 420, '#F87171', 'bullseye'],
      ['tag-bounce-out', 'Bounce Out Specialist', 400, '#FB923C'],
      ['tag-checkout-pending', 'Checkout Pending', 380, '#60A5FA'],
      ['tag-sunday-league', 'Sunday League', 360, '#4ADE80'],
      ['tag-chalk-prince', 'Chalk Dust Prince', 450, '#E5E7EB', 'crown'],
      ['tag-one-leg-glory', 'One Leg From Glory', 480, '#FACC15', 'trophy'],
    ]),
    ...family('RARE', 'neon', [
      ['tag-late-practice', 'Late To Practice', 420, '#F472B6', 'moon'],
      ['tag-double-top-dreamer', 'Double Top Dreamer', 450, '#22D3EE', 'star'],
      ['tag-board-whisperer', 'Dartboard Whisperer', 520, '#A78BFA', 'ghost'],
      ['tag-wire-magnet', 'Wire Magnet', 480, '#FACC15', 'bolt'],
      ['tag-local-legend-ish', 'Local Legend-ish', 550, '#4ADE80', 'star'],
    ]),
    ...family('EPIC', 'glitch', [
      ['tag-bust-whisperer', 'Bust Whisperer', 1000, '#2DD4BF', 'skull', '#F43F5E'],
      ['tag-error-180', 'Error 180', 1100, '#F43F5E', 'bolt', '#22D3EE'],
      ['tag-chaos-goblin', 'Chaos Goblin', 1100, '#84CC16', 'ghost', '#EC4899'],
      ['tag-oche-glitch', 'Glitch In The Oche', 1050, '#8B5CF6', undefined, '#22D3EE'],
    ]),
    ...family('EPIC', 'gradient', [
      ['tag-pub-royalty', 'Pub Royalty', 1200, '#F59E0B', 'crown', '#EF4444'],
      ['tag-midnight-thrower', 'Midnight Thrower', 950, '#6366F1', 'moon', '#0EA5E9'],
      ['tag-sunrise-thrower', 'Sunrise Thrower', 950, '#F59E0B', 'sun', '#EC4899'],
      ['tag-clover-club', 'Lucky Clover Club', 1000, '#22C55E', 'clover', '#A3E635'],
      ['tag-rocket-fuel', 'Rocket Fuel', 1150, '#F97316', 'rocket', '#EAB308'],
    ]),
    ...family('EPIC', 'shimmer', [
      ['tag-sir-bounce', 'Sir Bounce-A-Lot', 1300, '#94A3B8', 'swords', '#E2E8F0'],
      ['tag-ice-veins-ish', 'Ice In Veins-ish', 1250, '#38BDF8', 'snowflake', '#BAE6FD'],
    ]),
    ...family('LEGENDARY', 'shimmer', [
      ['tag-chalk-emperor', 'Chalk Emperor', 2900, '#F59E0B', 'crown', '#FDE68A'],
      ['tag-hall-of-flame', 'Hall Of Flame', 2800, '#EF4444', 'flame', '#FDBA74'],
      ['tag-shield-wall', 'Shield Wall', 2700, '#22D3EE', 'shield', '#A5F3FC'],
    ]),
    ...family('LEGENDARY', 'shimmer', [
      ['tag-final-boss-ish', 'The Final Boss-ish', 3100, '#F43F5E', 'skull', '#7C3AED'],
      ['tag-wolfram-whale', 'Wolfram Whale', 3300, '#22D3EE', 'gem', '#6366F1'],
      ['tag-oche-deity', 'Oche Deity', 3500, '#F59E0B', 'star', '#F43F5E'],
    ]),
  ],
})