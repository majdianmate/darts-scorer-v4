/** A meccs szerkezete a beállításokból (`settings/match.ts`). */
export interface MatchStructure {
    format: 'FIRST_TO' | 'BEST_OF'
    legs: number
    /** null = nincs szett: a meccs a legekből áll. */
    setsToWin: number | null
  }
  
  /** Hány leg kell egy szett (szett nélkül: a meccs) megnyeréséhez. */
  export const legsToWin = (s: Pick<MatchStructure, 'format' | 'legs'>): number =>
    s.format === 'FIRST_TO' ? s.legs : Math.floor(s.legs / 2) + 1