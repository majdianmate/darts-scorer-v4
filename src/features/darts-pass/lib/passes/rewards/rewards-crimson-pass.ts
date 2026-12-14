import type { RewardTable } from '../../types'

/**
 * A DARTS PASS JUTALMAI (az alap pass: nincs prémium sáv, minden jutalom a FREE sávban van, szintenként egy; 1–30).
 * A kiosztás szintek szerint:
 *  - minden 5. szint (5, 10 … 30): a crimson Mythic tétel (keret, címke, kijelző, győzelmi animáció, téma, belépő animáció)
 *  - 3, 8, 13, 18, 23, 28: Wolfram, egyre több, együtt 900
 *  - 2, 12, 22: XP Boost; 7, 17, 27: ELO Shield
 *  - a többi szint: új crimson kozmetikum (keret, címke, téma), a szinttel egyre ritkább (Common → Rare → Epic)
 * Az `itemId`-k a shop katalógusából valók (`shop/lib/kinds/*.ts`); a tesztek ellenőrzik, hogy léteznek.
 * A `soon` a még nem létező tétel helyfoglalója: addig látszik, de nem vehető át (ebben a passban már nincs ilyen).
 */
export const CRIMSON_PASS_REWARDS: RewardTable = {
  FREE: {
    0: { kind: 'wolfram', amount: 100 },
    1: { kind: 'item', itemId: 'scarlet-rim' },
    2: { kind: 'item', itemId: 'xp-boost' },
    3: { kind: 'wolfram', amount: 90 },
    4: { kind: 'item', itemId: 'tag-red-mist' },
    5: { kind: 'item', itemId: 'blood-moon' },
    6: { kind: 'item', itemId: 'garnet-band' },
    7: { kind: 'item', itemId: 'elo-shield' },
    8: { kind: 'wolfram', amount: 120 },
    9: { kind: 'item', itemId: 'cherry-stripes' },
    10: { kind: 'item', itemId: 'crimson-sovereign' },
    11: { kind: 'item', itemId: 'tag-seeing-red' },
    12: { kind: 'item', itemId: 'xp-boost' },
    13: { kind: 'wolfram', amount: 140 },
    14: { kind: 'item', itemId: 'scarlet-dusk' },
    15: { kind: 'item', itemId: 'crimson-surge' },
    16: { kind: 'item', itemId: 'ember-checker' },
    17: { kind: 'item', itemId: 'elo-shield' },
    18: { kind: 'wolfram', amount: 160 },
    19: { kind: 'item', itemId: 'blood-glint' },
    20: { kind: 'item', itemId: 'crimson-reign' },
    21: { kind: 'item', itemId: 'tag-crimson-tide' },
    22: { kind: 'item', itemId: 'xp-boost' },
    23: { kind: 'wolfram', amount: 180 },
    24: { kind: 'item', itemId: 'vermilion-spin' },
    25: { kind: 'item', itemId: 'crimson-eclipse' },
    26: { kind: 'item', itemId: 'tag-red-handed' },
    27: { kind: 'item', itemId: 'elo-shield' },
    28: { kind: 'wolfram', amount: 210 },
    29: { kind: 'item', itemId: 'scarlet-paper' },
    30: { kind: 'item', itemId: 'crimson-walk-on' },
  },
  PREMIUM: {},
}