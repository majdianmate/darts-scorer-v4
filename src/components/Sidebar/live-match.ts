import { useActiveMatches } from '#/features/match/hooks/use-match-lists'
import { matchLine } from '#/features/match/lib/match-labels'

export interface LivePlayer {
  name: string
  remaining: number
  throwing: boolean
}

export interface LiveMatch {
  id: string
  /** pl. "501 · Double out · First to 3 legs" */
  label: string
  players: [LivePlayer, LivePlayer]
  legs: [number, number]
}

/**
 * A user legutóbb indított élő meccse a sidebarhoz (null = nincs). Az első két csapatot mutatja;
 * a lista 15 másodpercenként frissül (`useActiveMatches`).
 */
export function useLiveMatch(): LiveMatch | null {
  const { data } = useActiveMatches()
  const m = data?.[0]
  const [a, b] = m?.teams ?? []
  if (!m || !a || !b) return null
  const sets = m.structure.setsToWin !== null
  const player = (t: typeof a): LivePlayer => ({ name: t.name, remaining: t.remaining ?? m.game.startingScore, throwing: m.currentTeamId === t.id })
  return { id: m.id, label: matchLine(m), players: [player(a), player(b)], legs: sets ? [a.sets, b.sets] : [a.legs, b.legs] }
}