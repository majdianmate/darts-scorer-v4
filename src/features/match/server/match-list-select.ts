import type { Prisma } from '#/generated/prisma/client'
import type { X01State } from '../engine/x01'
import type { MatchListItem } from '../lib/match-list'
import { parseSettings } from '../settings/stored'

/** A meccs-listák közös lekérdezése: a meccs, a csapatok és a játékosok (kör nélkül; az állás a `state`-ből jön). */
export const listSelect = {
  id: true,
  status: true,
  startedAt: true,
  endedAt: true,
  club: { select: { id: true, name: true, color: true } },
  gameMode: true,
  settings: true,
  winnerTeamId: true,
  currentTeamId: true,
  state: true,
  teams: {
    orderBy: { position: 'asc' },
    select: {
      id: true,
      name: true,
      color: true,
      icon: true,
      players: { orderBy: { position: 'asc' }, select: { id: true, name: true, image: true, userId: true } },
    },
  },
} satisfies Prisma.MatchSelect

type ListRow = Prisma.MatchGetPayload<{ select: typeof listSelect }>

export function toListItem(row: ListRow): MatchListItem {
  const { structure, game } = parseSettings(row.gameMode, row.settings)
  const state = row.state as unknown as X01State | null
  return {
    id: row.id,
    status: row.status,
    startedAt: row.startedAt.toISOString(),
    endedAt: row.endedAt ? row.endedAt.toISOString() : null,
    club: row.club,
    structure,
    game,
    winnerTeamId: row.winnerTeamId,
    currentTeamId: row.currentTeamId,
    legNumber: state?.legNumber ?? 1,
    teams: row.teams.map((t) => {
      const s = state?.teams.find((x) => x.id === t.id)
      return { ...t, legs: s?.legs ?? 0, sets: s?.sets ?? 0, remaining: s?.remaining ?? null }
    }),
  }
}