import type { RewardTable } from '../../types'

/**
 * A CRYSTAL PASS JUTALMAI (prémiumos pass: 1000 Wolfram; 30 szint, mindkét sávon minden szinten egy jutalom).
 * A kiosztás:
 *  - minden 5. szint (5, 10 … 30) exkluzív Mythic, mindkét sávban van belőlük (csak innen szerezhetők):
 *    FREE: 5 keret, 15 pontszám-kijelzés, 25 téma; PREMIUM: 10 címke, 20 győzelmi animáció, 30 belépő animáció
 *  - PREMIUM Wolfram (10 db, együtt 900): az ár 90%-a megtérül; PREMIUM boost 3, 14, 23 és ELO Shield 7, 19
 *  - FREE Wolfram (3, 8, 12 … 28), boost (2, 10, 18, 26), shield (6, 14, 22)
 *  - a többi szint kozmetikum: FREE Common → Rare → Epic, PREMIUM Rare → Epic → Legendary
 * Az `itemId`-k a shop katalógusából valók (`shop/items/*`); a tesztek ellenőrzik, hogy léteznek.
 */
export const CRYSTAL_PASS_REWARDS: RewardTable = {
  FREE: {
    0: { kind: 'wolfram', amount: 100 },
    1: { kind: 'item', itemId: 'frost-rim' },
    2: { kind: 'item', itemId: 'xp-boost' },
    3: { kind: 'wolfram', amount: 50 },
    4: { kind: 'item', itemId: 'tag-frosty-fingers' },
    5: { kind: 'item', itemId: 'crystal-halo' },
    6: { kind: 'item', itemId: 'elo-shield' },
    7: { kind: 'item', itemId: 'bubblegum-rim' },
    8: { kind: 'wolfram', amount: 60 },
    9: { kind: 'item', itemId: 'twin-tone' },
    10: { kind: 'item', itemId: 'xp-boost' },
    11: { kind: 'item', itemId: 'candy-stripes' },
    12: { kind: 'wolfram', amount: 70 },
    13: { kind: 'item', itemId: 'tag-cotton-candy-crew' },
    14: { kind: 'item', itemId: 'elo-shield' },
    15: { kind: 'item', itemId: 'crystal-shatter' },
    16: { kind: 'wolfram', amount: 80 },
    17: { kind: 'item', itemId: 'baby-blue' },
    18: { kind: 'item', itemId: 'xp-boost' },
    19: { kind: 'item', itemId: 'tag-ice-cold-pint' },
    20: { kind: 'wolfram', amount: 90 },
    21: { kind: 'item', itemId: 'pink-pulse' },
    22: { kind: 'item', itemId: 'elo-shield' },
    23: { kind: 'item', itemId: 'cotton-glow' },
    24: { kind: 'wolfram', amount: 100 },
    25: { kind: 'item', itemId: 'crystal-aurora' },
    26: { kind: 'item', itemId: 'xp-boost' },
    27: { kind: 'item', itemId: 'crystal-day' },
    28: { kind: 'wolfram', amount: 110 },
    29: { kind: 'item', itemId: 'opal-glint' },
    30: { kind: 'item', itemId: 'tag-glass-cannon-ish' },
  },
  PREMIUM: {
    0: { kind: 'wolfram', amount: 100 },
    1: { kind: 'item', itemId: 'ice-checker' },
    2: { kind: 'wolfram', amount: 60 },
    3: { kind: 'item', itemId: 'xp-boost' },
    4: { kind: 'item', itemId: 'tag-sugar-frost' },
    5: { kind: 'wolfram', amount: 70 },
    6: { kind: 'item', itemId: 'pastel-dots' },
    7: { kind: 'item', itemId: 'elo-shield' },
    8: { kind: 'wolfram', amount: 80 },
    9: { kind: 'item', itemId: 'crystal-spin' },
    10: { kind: 'item', itemId: 'crystal-royalty' },
    11: { kind: 'item', itemId: 'tag-diamond-dust' },
    12: { kind: 'wolfram', amount: 80 },
    13: { kind: 'item', itemId: 'crystal-night' },
    14: { kind: 'item', itemId: 'xp-boost' },
    15: { kind: 'wolfram', amount: 90 },
    16: { kind: 'item', itemId: 'ice-neon' },
    17: { kind: 'item', itemId: 'tag-sparkle-tax' },
    18: { kind: 'wolfram', amount: 90 },
    19: { kind: 'item', itemId: 'elo-shield' },
    20: { kind: 'item', itemId: 'crystal-bloom' },
    21: { kind: 'item', itemId: 'crystal-crown' },
    22: { kind: 'wolfram', amount: 100 },
    23: { kind: 'item', itemId: 'xp-boost' },
    24: { kind: 'item', itemId: 'pink-glass' },
    25: { kind: 'wolfram', amount: 100 },
    26: { kind: 'item', itemId: 'tag-crystal-clear-ish' },
    27: { kind: 'wolfram', amount: 110 },
    28: { kind: 'item', itemId: 'ice-fire' },
    29: { kind: 'wolfram', amount: 120 },
    30: { kind: 'item', itemId: 'crystal-descent' },
  },
}