/** A vesztes oldal tétjéből ennyi része jut a nyerteseknek (a többit a bank viszi). */
export const LOSER_SHARE = 0.25

/**
 * Egy nyertes tét kifizetése: tét × szorzó + a vesztesek tétjeinek LOSER_SHARE-e, a nyertes tétjének arányában.
 * (Ez tükrözi a settle_bet SQL-függvényt; a kijelzett előnézethez kell.) A szorzók a nyitáskor rögzülnek, a modell számolja őket
 * (lásd lib/pricing).
 */
export function winnerPayout(stake: number, multiplier: number, winnersStake: number, losersStake: number): number {
  const share = winnersStake > 0 ? Math.floor((LOSER_SHARE * losersStake * stake) / winnersStake) : 0
  return Math.floor(stake * multiplier) + share
}
