export interface FactTurn {
  legId: string
  teamId: string
  playerId: string
  score: number
  forced: boolean
}

/** A meccs köreiből számolt tények, amit a statisztika-motor nem ad: a legnagyobb kör és a kiszállók listája (alanyonként). */
export interface VisitFacts {
  /** Kulcs: `p:<játékos>`, `t:<csapat>`, vagy `m` (az egész meccs). */
  maxVisit: Map<string, number>
  checkouts: Map<string, number[]>
}

/** A fogadás alanyának kulcsa a `VisitFacts`-ban. */
export const factKey = (b: { subjectKind: string; teamId: string | null; playerId: string | null }) => (b.subjectKind === 'MATCH' ? 'm' : b.subjectKind === 'TEAM' ? `t:${b.teamId ?? ''}` : `p:${b.playerId ?? ''}`)

/**
 * A köröket időrendben végigjátssza: a maradékot a pontokból számolja újra (leg és csapat szerint, mint a statisztika),
 * a kierőszakolt köröket kihagyja. Kiszálló = az a kör, ami lenullázta a maradékot; az értéke a kör előtti maradék.
 */
export function visitFacts(turns: readonly FactTurn[], startingScore: number): VisitFacts {
  const maxVisit = new Map<string, number>()
  const checkouts = new Map<string, number[]>()
  const scored = new Map<string, number>()
  const top = (key: string, score: number) => {
    if (score > (maxVisit.get(key) ?? 0)) maxVisit.set(key, score)
  }
  for (const t of turns) {
    const key = `${t.legId}:${t.teamId}`
    const before = Math.max(0, startingScore - (scored.get(key) ?? 0))
    scored.set(key, (scored.get(key) ?? 0) + t.score)
    if (t.forced) continue
    for (const k of [`p:${t.playerId}`, `t:${t.teamId}`, 'm']) top(k, t.score)
    if (before > 0 && before - t.score <= 0) {
      for (const k of [`p:${t.playerId}`, `t:${t.teamId}`, 'm']) checkouts.set(k, [...(checkouts.get(k) ?? []), before])
    }
  }
  return { maxVisit, checkouts }
}
