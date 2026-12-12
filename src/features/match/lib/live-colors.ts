import type { MatchView, TeamView } from './match-view'

const norm = (c: string | null | undefined): string | null => (c ? c.toLowerCase() : null)

/**
 * A csapat megjelenített színe: a játékosok ÉLŐ (user-beállítású) színe, ha van;
 * több különböző szín esetén az első; különben a csapatra mentett szín.
 * Így ha a user átállítja a színét, a már létrehozott meccsek is az újat mutatják.
 */
export function liveTeamColor(team: TeamView): string {
  const first = team.players.map((p) => norm(p.user?.color)).find((c): c is string => !!c)
  return first ?? team.color
}

/** A meccs csapatai az élő színekkel (a `team.color` mindenhol a megjelenített szín). */
export function withLiveColors(m: MatchView): MatchView {
  return { ...m, teams: m.teams.map((t) => ({ ...t, color: liveTeamColor(t) })) }
}