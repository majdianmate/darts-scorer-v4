import type { Prisma } from '#/generated/prisma/client'
import type { matchDetailSelect, matchListSelect } from '../server/match-selects'

/** Egy meccs a listákban (a Prisma select-ből levezetve). */
export type MatchListItem = Prisma.MatchGetPayload<{ select: typeof matchListSelect }>
export type MatchTeamItem = MatchListItem['teams'][number]
export type MatchPlayerItem = MatchTeamItem['players'][number]

/** A meccs-oldal adata; `isPlayer`: játékos/létrehozó (vagy csak klubtagként néző). */
export type MatchDetail = Prisma.MatchGetPayload<{ select: typeof matchDetailSelect }> & { isPlayer: boolean }
export type MatchLeg = MatchDetail['legs'][number]
export type MatchTurn = MatchDetail['turns'][number]