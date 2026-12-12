import type { MatchView } from './match-view'

export interface TeamStanding {
  teamId: string
  /** Megnyert legek az aktuális szettben (szett nélkül: összesen). */
  legsWon: number
  /** Megnyert szettek. */
  setsWon: number
  /** Hátralévő pont az aktuális legben. */
  remaining: number
}

/** Az állás a meccs állapotából (amíg nincs kezdő csapat: mindenki a kezdőponton, 0 leggel). */
export function standings(m: Pick<MatchView, 'state' | 'teams' | 'game'>): Map<string, TeamStanding> {
  const out = new Map<string, TeamStanding>()
  for (const t of m.teams) {
    const s = m.state?.teams.find((x) => x.id === t.id)
    out.set(t.id, { teamId: t.id, legsWon: s?.legs ?? 0, setsWon: s?.sets ?? 0, remaining: s?.remaining ?? m.game.startingScore })
  }
  return out
}