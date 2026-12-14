import { passDef, type PassId } from './passes'
import type { Track } from './types'

/** Egy jutalom állapota: zárt (a szint még nincs meg), prémium kell, átvehető, átvett. */
export type CardState = 'locked' | 'premium-locked' | 'claimable' | 'claimed'

interface Standing {
  level: number
  premium: boolean
  claimed: string[]
}

export function cardState(s: Standing, track: Track, level: number): CardState {
  if (s.claimed.includes(`${track}:${level}`)) return 'claimed'
  if (level > s.level) return 'locked'
  if (track === 'PREMIUM' && !s.premium) return 'premium-locked'
  return 'claimable'
}

/**
 * Hány jutalom vehető át azonnal a "Claim all" gombbal (a választós és a "soon" nélkül) és hány a választós.
 * A 0. szint a kezdő ajándék (csak a FREE sávban): mindenkinek azonnal átvehető.
 */
export function countClaimable(passId: PassId, s: Standing): { plain: number; choice: number } {
  const def = passDef(passId)
  let plain = 0
  let choice = 0
  for (const track of ['FREE', 'PREMIUM'] as const) {
    for (let level = 0; level <= def.maxLevel; level++) {
      const r = def.rewards[track][level]
      if (!r || cardState(s, track, level) !== 'claimable') continue
      if (r.kind === 'choice') choice += 1
      else if (r.kind !== 'soon') plain += 1
    }
  }
  return { plain, choice }
}