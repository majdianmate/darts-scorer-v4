import type { prisma } from '#/db'
import type { Prisma } from '#/generated/prisma/client'
import { PRICING } from '../lib/pricing/config'
import { thinNote } from '../lib/pricing/book'
import type { MatchCtx } from './match-context'

type Db = typeof prisma | Prisma.TransactionClient

/** A rejtett statisztika-piacok magyarázata: azok a játékosok, akiknek kevés a lejátszott meccsük (olcsó számlálás, nem a szimulációból). */
export async function hiddenNotes(db: Db, ctx: MatchCtx): Promise<string[]> {
  if (ctx.support !== 'full') return []
  const notes: string[] = []
  for (const team of ctx.teams) {
    const p = team.players.at(0)
    if (!p?.userId) {
      if (p) notes.push(`${p.name} is a guest — stat markets are hidden`)
      continue
    }
    const n = await db.match.count({
      where: { status: 'ENDED', gameMode: ctx.gameMode, players: { some: { OR: [{ userId: p.userId }, { clubMember: { userId: p.userId } }] } } },
    })
    if (n < PRICING.minMatches) notes.push(`${thinNote(p.name, n)} — stat markets are hidden`)
  }
  return notes
}
