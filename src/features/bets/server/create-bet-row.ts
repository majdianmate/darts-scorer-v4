import type { Prisma } from '#/generated/prisma/client'
import { describeClaim } from '../lib/claim'
import type { Priced } from '../lib/pricing/book'
import { sideNames, subjectOfSpec } from './match-context'
import type { MatchCtx } from './match-context'

type Tx = Prisma.TransactionClient

/** A modell-pillanatképpel és a rögzített szorzókkal ellátott fogadás-sor (entry nélkül). Ha ugyanez az állítás már nyitva van, azt adja vissza. */
export async function createBetRow(tx: Tx, ctx: MatchCtx, priced: Priced, userId: string): Promise<{ betId: string; existed: boolean }> {
  const subject = subjectOfSpec(ctx, priced.spec)
  if (!subject) throw new Error('INVALID_CLAIM')
  const existing = await tx.bet.findFirst({
    where: { matchId: ctx.id, status: 'OPEN', subjectKind: subject.kind, teamId: subject.teamId, playerId: subject.playerId, metric: priced.spec.metric, op: priced.spec.op, line: priced.spec.line },
    select: { id: true },
  })
  if (existing) return { betId: existing.id, existed: true }
  const created = await tx.bet.create({
    data: {
      matchId: ctx.id,
      clubId: ctx.clubId,
      createdById: userId,
      subjectKind: subject.kind,
      teamId: subject.teamId,
      playerId: subject.playerId,
      metric: priced.spec.metric,
      op: priced.spec.op,
      line: priced.spec.line,
      claim: describeClaim({ kind: subject.kind, subjectName: subject.name, metric: priced.spec.metric, op: priced.spec.op, line: priced.spec.line, teams: sideNames(ctx) }),
      clubName: ctx.clubName,
      teamName: subject.name,
      matchLabel: ctx.teams.map((t) => t.name).join(' vs '),
      multiplierAgree: priced.yes,
      multiplierAgainst: priced.no,
      model: priced.model as unknown as Prisma.InputJsonObject,
    },
    select: { id: true },
  })
  return { betId: created.id, existed: false }
}
