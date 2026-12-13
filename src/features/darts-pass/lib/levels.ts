import { passDef, type PassId } from './passes'

export interface LevelInfo {
  /** Elért szint (0–maxLevel). */
  level: number
  /** XP a jelenlegi szinten belül. */
  into: number
  /** Mennyi kell a következő szintig (0 az utolsó szinten). */
  need: number
  maxed: boolean
}

/** Az összes XP, ami a pass utolsó szintjéhez kell. */
export const totalXp = (pass: PassId): number => {
  const d = passDef(pass)
  return Array.from({ length: d.maxLevel }, (_, i) => d.levelCost(i + 1)).reduce((a, b) => a + b, 0)
}

/** Az XP-ből szint (a küszöbön lép). */
export function levelFromXp(pass: PassId, xp: number): LevelInfo {
  const d = passDef(pass)
  let left = Math.max(0, Math.floor(xp))
  for (let n = 1; n <= d.maxLevel; n++) {
    const cost = d.levelCost(n)
    if (left < cost) return { level: n - 1, into: left, need: cost, maxed: false }
    left -= cost
  }
  return { level: d.maxLevel, into: 0, need: 0, maxed: true }
}