import type { Prisma } from '#/generated/prisma/client'
import type { BetView, MyEntry } from '../lib/bet-view'
import { parseModel } from '../lib/bet-model'
import type { Metric, Op, SubjectKind } from '../lib/claim'

/** Egy fogadás minden, ami a nézethez kell. */
export const betSelect = {
  id: true,
  matchId: true,
  claim: true,
  subjectKind: true,
  teamId: true,
  playerId: true,
  metric: true,
  op: true,
  line: true,
  matchLabel: true,
  teamName: true,
  model: true,
  clubName: true,
  status: true,
  winningSide: true,
  createdAt: true,
  settledAt: true,
  multiplierAgree: true,
  multiplierAgainst: true,
  createdBy: { select: { id: true, displayName: true, name: true } },
  entries: { select: { userId: true, side: true, stake: true, status: true, payout: true } },
} satisfies Prisma.BetSelect

export type BetRow = Prisma.BetGetPayload<{ select: typeof betSelect }>

/** Szerver-oldali fogadás-sor → nézet. `canJoin`: a hívó jogosult és még nem csatlakozott (a tét-szabályokat az SQL őrzi). */
export function toBetView(b: BetRow, me: string, eligible: boolean): BetView {
  const sum = (side: 'AGREE' | 'AGAINST') => {
    const es = b.entries.filter((e) => e.side === side)
    return { stake: es.reduce((a, e) => a + e.stake, 0), count: es.length }
  }
  const agree = sum('AGREE')
  const against = sum('AGAINST')
  const mine = b.entries.find((e) => e.userId === me)
  const my: MyEntry | null = mine ? { side: mine.side, stake: mine.stake, status: mine.status, payout: mine.payout } : null
  return {
    id: b.id,
    matchId: b.matchId,
    claim: b.claim,
    subjectKind: b.subjectKind as SubjectKind,
    teamId: b.teamId,
    playerId: b.playerId,
    metric: b.metric as Metric,
    op: b.op as Op | null,
    line: b.line,
    matchLabel: b.matchLabel,
    subjectName: b.teamName,
    model: parseModel(b.model),
    clubName: b.clubName,
    status: b.status,
    winningSide: b.winningSide,
    createdAt: b.createdAt.toISOString(),
    settledAt: b.settledAt ? b.settledAt.toISOString() : null,
    openedBy: { id: b.createdBy.id, name: b.createdBy.displayName || b.createdBy.name },
    agree,
    against,
    multiplierAgree: b.multiplierAgree,
    multiplierAgainst: b.multiplierAgainst,
    pot: agree.stake + against.stake,
    my,
    canJoin: eligible && b.status === 'OPEN' && !my,
  }
}