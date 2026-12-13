export const matchKeys = {
  all: ['match'] as const,
  /** A meccsért kifizetett Wolfram játékosonként. */
  rewards: (id: string) => ['match', 'rewards', id] as const,
  /** A meccsért járó pass-XP játékosonként (a boost többletével). */
  xp: (id: string) => ['match', 'xp', id] as const,
  detail: (id: string) => ['match', 'detail', id] as const,
  /** Minden meccs-lista (saját, klub, élő). */
  lists: ['match', 'list'] as const,
  /** A belépett user meccsei (a matches oldal). */
  mine: ['match', 'list', 'mine'] as const,
  /** Egy klub meccsei. */
  club: (clubId: string) => ['match', 'list', 'club', clubId] as const,
  /** A user élő meccsei (sidebar, dashboard). */
  active: ['match', 'list', 'active'] as const,
  candidateProfiles: (ids: { userIds: string[]; memberIds: string[] }) => ['match', 'candidate-profiles', ids] as const,
}