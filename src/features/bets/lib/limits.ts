/** Tét-határok (megegyeznek a bet_place_entry SQL-függvénnyel). */
export const BET_MIN = 10
export const BET_MAX = 500

/** A legnagyobb tét az egyenleg alapján: legfeljebb 500, és legfeljebb az egyenleg fele. */
export const maxStake = (balance: number) => Math.min(BET_MAX, Math.floor(balance / 2))

/** Mennyit kapna vissza (tét + nyereség), ha a választott oldal nyer: arányos osztozás a teljes poton. */
export function payoutPreview(side: { stake: number }, pot: number, stake: number): number {
  const winners = side.stake + stake
  return Math.floor((stake * (pot + stake)) / winners)
}