import type { CheckoutPlayer, FinishCount } from '../checkout/types'

/** A pontszámok tartománya egy körben: 0–180. */
export const MAX_VISIT = 180

/**
 * Egy játékos (vagy mindenki) dobásainak összesítése a szimulációhoz.
 *  - `scores[s]`: hány olyan kör volt, ami s pontot ért, és még 170 fölötti maradékról indult (a "pontgyűjtő" szakasz);
 *  - `finishDarts[k]`: a kiszálló körökben hányszor volt k + 1 a dobott nyilak száma.
 */
export interface ScoreProfile {
  scores: number[]
  finishDarts: [number, number, number]
}

/** Amit a játékos tényleges meccseiből mérünk (összevetéshez a szimulációval). */
export interface ActualStats {
  points: number
  darts: number
  legsPlayed: number
  legsWon: number
}

export interface SimPlayer extends CheckoutPlayer {
  profile: ScoreProfile
  actual: ActualStats
}

export interface SimPopulation {
  byValue: FinishCount[]
  profile: ScoreProfile
}

export interface SimRecords {
  players: SimPlayer[]
  population: SimPopulation
}

export const emptyProfile = (): ScoreProfile => ({ scores: new Array<number>(MAX_VISIT + 1).fill(0), finishDarts: [0, 0, 0] })
