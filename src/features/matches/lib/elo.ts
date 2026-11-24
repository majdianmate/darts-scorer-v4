/** ELO-beállítások: itt hangolható az egész rendszer. */
export const ELO = {
    START: 1000,
    FLOOR: 100,
    /** A meccs győztesének nagy tétje. */
    K_MATCH: 24,
    /** Minden leg külön kis tét. */
    K_LEG: 4,
    /** Csapaton belüli elosztás: dobott átlag és kiszállások súlya. */
    C_AVG: 40,
    C_CHECKOUT: 12,
    /** Új játékosok gyorsabban mozognak. */
    NEWBIE_GAMES: 10,
    NEWBIE_FACTOR: 1.5,
  } as const
  
  export interface EloPlayer {
    id: string        // match_players.id
    userId: string
    elo: number
    games: number     // eddigi rangsorolt meccsei
    points: number    // dobott pontok (a kényszerített körök nélkül)
    darts: number     // dobott nyilak
    checkouts: number // ennyi legen ő zárt
  }
  export interface EloTeam { id: string; legsWon: number; players: EloPlayer[] }
  export interface EloInput { teams: EloTeam[]; legWinners: string[]; winnerTeamId: string }
  export interface EloResult { playerId: string; userId: string; before: number; after: number }
  
  const expected = (a: number, b: number) => 1 / (1 + 10 ** ((b - a) / 400))
  const mean = (xs: number[]) => (xs.length ? xs.reduce((s, x) => s + x, 0) / xs.length : 0)
  
  /**
   * Meccs + leg ELO: ΔR = K_meccs·(S−E) + K_leg·Σ(S_leg−E), csapatonként párosával az ellenfelekkel.
   * A 3–0 (nettó +3) kevesebbet ér, mint az 5–1 (+4), és többet, mint a 3–2 (+1).
   * Csak regisztrált játékosok számítanak (a vendégek nincsenek a bemenetben); ha nincs legalább két ilyen csapat → nincs ELO.
   */
  export function computeElo({ teams, legWinners, winnerTeamId }: EloInput): EloResult[] {
    const rated = teams.filter((t) => t.players.length > 0)
    if (rated.length < 2) return []
  
    const rating = new Map(rated.map((t) => [t.id, mean(t.players.map((p) => p.elo))]))
    const allPoints = rated.flatMap((t) => t.players).reduce((s, p) => s + p.points, 0)
    const allDarts = rated.flatMap((t) => t.players).reduce((s, p) => s + p.darts, 0)
    const matchAvg = allDarts > 0 ? (allPoints / allDarts) * 3 : 0
  
    const out: EloResult[] = []
    for (const a of rated) {
      let delta = 0
      for (const b of rated) {
        if (a.id === b.id) continue
        const e = expected(rating.get(a.id) ?? ELO.START, rating.get(b.id) ?? ELO.START)
        const s = a.id === winnerTeamId ? 1 : b.id === winnerTeamId ? 0 : a.legsWon > b.legsWon ? 1 : a.legsWon < b.legsWon ? 0 : 0.5
        const pair = legWinners.filter((w) => w === a.id || w === b.id)
        const wins = pair.filter((w) => w === a.id).length
        delta += ELO.K_MATCH * (s - e) + ELO.K_LEG * (wins - pair.length * e)
      }
      delta /= rated.length - 1
  
      // Csapaton belüli, nullaösszegű korrekció: ki húzta a csapatot.
      const avgOf = (p: EloPlayer) => (p.darts > 0 && matchAvg > 0 ? (p.points / p.darts) * 3 / matchAvg : 1)
      const zMean = mean(a.players.map(avgOf))
      const coTotal = a.players.reduce((s, p) => s + p.checkouts, 0)
  
      for (const p of a.players) {
        const coShare = coTotal > 0 ? p.checkouts / coTotal - 1 / a.players.length : 0
        const adjust = ELO.C_AVG * (avgOf(p) - zMean) + ELO.C_CHECKOUT * coShare
        const k = p.games < ELO.NEWBIE_GAMES ? ELO.NEWBIE_FACTOR : 1
        out.push({ playerId: p.id, userId: p.userId, before: p.elo, after: Math.max(ELO.FLOOR, Math.round(p.elo + (delta + adjust) * k)) })
      }
    }
    return out
  }