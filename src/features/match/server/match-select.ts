import type { Prisma } from '#/generated/prisma/client'
import type { X01State } from '../engine/x01'
import type { MatchHead, MatchView, TurnRow } from '../lib/match-view'
import { parseSettings } from '../settings/stored'
import type { DartEntry } from '../lib/visit-input'
import type { ScoreEntryMode } from '../lib/score-entry'

/** Egy kör az oldalhoz. */
export const turnSelect = {
  id: true,
  seq: true,
  teamId: true,
  playerId: true,
  score: true,
  dartsThrown: true,
  darts: true,
  forced: true,
  checkoutAttempts: true,
  createdAt: true,
} satisfies Prisma.TurnSelect

/** A meccs oldalának lekérdezése: a meccs, a csapatok (játékosokkal) és az utolsó körök. */
export const matchViewSelect = {
  id: true,
  club: { select: { id: true, name: true, color: true } },
  startedAt: true,
  status: true,
  gameMode: true,
  settings: true,
  startingTeamId: true,
  currentTeamId: true,
  winnerTeamId: true,
  state: true,
  version: true,
  endedAt: true,
  updatedAt: true,
  teams: {
    orderBy: { position: 'asc' },
    select: {
      id: true,
      name: true,
      color: true,
      icon: true,
      position: true,
      players: { orderBy: { position: 'asc' }, select: { id: true, name: true, image: true, userId: true, position: true, eloBefore: true, eloAfter: true, eloShield: true, user: { select: { scoreEntry: true, color: true, elo: true } } } },    },
  },
  turns: { orderBy: { seq: 'asc' }, select: turnSelect },
} satisfies Prisma.MatchSelect

export const headSelect = {
  status: true,
  state: true,
  version: true,
  startingTeamId: true,
  currentTeamId: true,
  winnerTeamId: true,
  endedAt: true,
  updatedAt: true,
} satisfies Prisma.MatchSelect

type HeadRow = Prisma.MatchGetPayload<{ select: typeof headSelect }>
type ViewRow = Prisma.MatchGetPayload<{ select: typeof matchViewSelect }>

export const toHead = (row: HeadRow): MatchHead => ({
  status: row.status,
  state: row.state as unknown as X01State | null,
  version: row.version,
  startingTeamId: row.startingTeamId,
  currentTeamId: row.currentTeamId,
  winnerTeamId: row.winnerTeamId,
  endedAt: row.endedAt ? row.endedAt.toISOString() : null,
  updatedAt: row.updatedAt.toISOString(),
})

type TurnPayload = Prisma.TurnGetPayload<{ select: typeof turnSelect }>

export const toTurnRow = (t: TurnPayload): TurnRow => ({
  id: t.id,
  seq: t.seq,
  teamId: t.teamId,
  playerId: t.playerId,
  score: t.score,
  dartsThrown: t.dartsThrown,
  darts: Array.isArray(t.darts) ? (t.darts as unknown as DartEntry[]) : null,
  forced: t.forced,
  checkoutAttempts: t.checkoutAttempts,
  createdAt: t.createdAt.toISOString(),
})

const entryMode = (v: string | null | undefined): ScoreEntryMode => (v === 'DARTS' || v === 'DARTS_TARGETS' || v === 'BOARD' ? v : 'TOTAL')

export function toMatchView(row: ViewRow, canScore: boolean, viewerScoreEntry: string | null): MatchView {
  const { mode, structure, game, match } = parseSettings(row.gameMode, row.settings)
  return {
    ...toHead(row),
    id: row.id,
    club: row.club,
    startedAt: row.startedAt.toISOString(),
    mode,
    structure,
    matchSettings: match,
    game,
    teams: row.teams.map((t) => ({
      ...t,
      players: t.players.map((p) => ({ ...p, user: p.user ? { scoreEntry: entryMode(p.user.scoreEntry), color: p.user.color, elo: p.user.elo } : null })),
    })),
    turns: row.turns.map(toTurnRow),
    canScore,
    viewerScoreEntry: entryMode(viewerScoreEntry),
  }
}