import type { MatchStatsView } from './stats/engine'
import { replayStats } from './stats/replay'
import { legIdOf } from './history'
import type { MatchView } from './match-view'

/**
 * A statisztika a körökből újraépítve (nincs tárolt pillanatkép): a legek a körökből jönnek (egy leg a kiszálló körrel ér véget).
 * Egy meccs néhány száz kör, ezért ez olcsó; a hívó `useMemo`-zza.
 */
export function matchStats(m: Pick<MatchView, 'id' | 'teams' | 'turns' | 'game'>): MatchStatsView {
  const start = m.game.startingScore
  const scored = new Map<string, number>()
  let leg = 1
  const turns = m.turns.map((t) => {
    const key = `${leg}:${t.teamId}`
    scored.set(key, (scored.get(key) ?? 0) + t.score)
    const turn = { legId: legIdOf(leg), teamId: t.teamId, playerId: t.playerId, score: t.score, darts: t.darts, dartsThrown: t.dartsThrown, forced: t.forced, checkoutAttempts: t.checkoutAttempts ?? undefined }
    if (start - (scored.get(key) ?? 0) <= 0) leg += 1
    return turn
  })
  const legs = Array.from({ length: leg }, (_, i) => ({ id: legIdOf(i + 1), number: i + 1 }))
  return replayStats({ matchId: m.id, roster: { teams: m.teams.map((t) => ({ id: t.id, players: t.players.map((p) => ({ id: p.id })) })) }, legs, turns, startingScore: start, outMode: m.game.outMode }).view()
}