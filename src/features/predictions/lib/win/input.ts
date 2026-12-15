import type { PairRecord, PlayerForm, WinInput } from '../types'

/** A win-modellek bemenete az A–B párra: a két játékos formája, az egymás elleni mérleg (A szemszögéből) és a meccs hossza. */
export function winInputFor(a: PlayerForm, b: PlayerForm, pairs: readonly PairRecord[], legsToWin: number): WinInput {
  const pair = pairs.find((p) => (p.aId === a.id && p.bId === b.id) || (p.aId === b.id && p.bId === a.id))
  const flip = pair?.aId !== a.id
  const headToHead = !pair
    ? { aWins: 0, bWins: 0, aLegWins: 0, bLegWins: 0 }
    : flip
      ? { aWins: pair.bWins, bWins: pair.aWins, aLegWins: pair.bLegWins, bLegWins: pair.aLegWins }
      : { aWins: pair.aWins, bWins: pair.bWins, aLegWins: pair.aLegWins, bLegWins: pair.bLegWins }
  return { a, b, headToHead, legsToWin }
}
