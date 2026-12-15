/** A meccs játékosa a felhasználó: közvetlenül, vagy klubtagként (a klubtag mögött lévő regisztrált fiók). */
export const playedBy = (userId: string) => ({ players: { some: { OR: [{ userId }, { clubMember: { userId } }] } } })

/** Szűrés a kezdőpontszámra (null = mindegyik): a beállítások JSON `game.startingScore` mezője. */
export const scoreFilter = (startingScore: number | null) => (startingScore === null ? {} : { settings: { path: ['game', 'startingScore'], equals: startingScore } })
