/** A meccs játékosa a felhasználó: közvetlenül, vagy klubtagként (a klubtag mögött lévő regisztrált fiók). */
export const playedBy = (userId: string) => ({ players: { some: { OR: [{ userId }, { clubMember: { userId } }] } } })

/** Szűrés a kezdőpontszámra (null = mindegyik): a beállítások JSON `game.startingScore` mezője. */
export const scoreFilter = (startingScore: number | null) => (startingScore === null ? {} : { settings: { path: ['game', 'startingScore'], equals: startingScore } })


/**
 * "Akkori" állapot: csak az adott időpont előtt lezárult meccsek számítanak (és maga a vizsgált meccs nem), hogy egy korábbi meccs
 * előrejelzése ne használja az azóta lejátszott meccseket. `null` / hiányzó: minden meccs (az aktuális állapot).
 */
export interface AsOf {
  before: Date
  excludeId: string
}

export const asOfFilter = (asOf: AsOf | null | undefined) => (asOf ? { endedAt: { lt: asOf.before }, id: { not: asOf.excludeId } } : {})
