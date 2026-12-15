/** Egy játékos formája: a meccseiből, legjeiből és az ELO-jából (a szerver adja, a modellek ebből számolnak). */
export interface PlayerForm {
  id: string
  name: string
  username: string
  image: string | null
  wins: number
  losses: number
  /** A megnyert / elvesztett legek száma ugyanezekben a meccsekben. */
  legWins: number
  legLosses: number
  elo: number
  eloMatches: number
}

/** Két játékos egymás elleni meccsei és legjei (A és B győzelmei, ha ellenfelek voltak). */
export interface PairRecord {
  aId: string
  bId: string
  aWins: number
  bWins: number
  aLegWins: number
  bLegWins: number
}

/** A win-modellek bemenete egy párra: A és B formája, az egymás elleni mérleg és a meccs hossza. */
export interface WinInput {
  a: PlayerForm
  b: PlayerForm
  headToHead: { aWins: number; bWins: number; aLegWins: number; bLegWins: number }
  /** A meccs hossza: hány leget kell megnyerni (first to N; best of 5 = 3). */
  legsToWin: number
}

/** A felhasználók listája az oldalon. */
export interface PredictionUser {
  id: string
  name: string
  username: string
  image: string | null
  matches: number
  wins: number
  elo: number
}

export interface WinRecords {
  players: PlayerForm[]
  pairs: PairRecord[]
}
