import { DARTS_PASS_REWARDS } from './rewards-darts-pass'
import type { PassDef } from './types'

export * from './types'

/**
 * A PASSEK REGISZTERE. Minden passnak saját XP-állása (`pass_progress`), szintjei, jutalmai és prémiuma van.
 * ÚJ PASS = egy új bejegyzés ide (+ a jutalmai egy külön fájlban, mint a `rewards-darts-pass.ts`). A kulcs kerül a `pass_id` oszlopokba.
 */
export const PASSES = {
  'darts-pass': {
    name: 'Darts Pass',
    maxLevel: 30,
    // Szintenként 10-zel több, így a vége nehezebb: összesen 12 150 XP a 30. szintig
    levelCost: (n) => 250 + 10 * n,
    // Az alap pass: nincs prémium sáv, minden jutalom a FREE sávban van
    premiumPrice: null,
    rewards: DARTS_PASS_REWARDS,
    xp: {
      placement: { 2: [100, 40], 3: [100, 60, 30], 4: [100, 70, 50, 30] },
      checkout: { divisor: 4, cap: 40 },
      average: { factor: 0.5, cap: 50, minDarts: 9 },
      daily: 50,
    },
    // Crimson téma
    theme: {
      accent: '#DC2646',
      accentDeep: '#7F1226',
      accentSoft: '#FDA4B4',
      onAccent: '#FFFFFF',
      premium: '#F5B942',
      milestone: ['#7F1226', '#E11D48', '#FB923C'],
      backdrop: { base: '#10131C', glow: 'rgb(225 29 72 / 0.20)' },
    },
    milestones: [5, 10, 15, 20, 25, 30],
  },
} as const satisfies Record<string, PassDef>

export type PassId = keyof typeof PASSES

export const PASS_IDS = Object.keys(PASSES) as [PassId, ...PassId[]]
export const isPassId = (v: string): v is PassId => v in PASSES
export const passDef = (id: PassId): PassDef => PASSES[id]
/** Van-e a passnak prémium sávja? (`premiumPrice: null` = nincs.) */
export const hasPremium = (id: PassId): boolean => PASSES[id].premiumPrice !== null

/** Ha a kozmetikum már megvan, a tétel árának ennyi százaléka jár Wolframban helyette. */
export const DUPLICATE_REFUND_PERCENT = 50