import { prisma } from '#/db'
import type { Prisma } from '#/generated/prisma/client'

type Db = typeof prisma | Prisma.TransactionClient

export interface BetRelation {
  /** Látja a meccs fogadásait (résztvevő, klubtag vagy a létrehozó barátja). */
  visible: boolean
  /** A meccs része (létrehozó vagy játékos): nézheti, de nem fogadhat. */
  participant: boolean
  /** Fogadhat (látja és nem résztvevő). */
  eligible: boolean
}

/**
 * A felhasználó viszonya egy meccs fogadásaihoz:
 *  - résztvevő (létrehozó / játékos): lát, de nem fogadhat
 *  - klub-meccs: a klub elfogadott tagja fogadhat
 *  - barátok meccse: a létrehozó (elfogadott) barátja fogadhat
 */
export async function betRelation(db: Db, matchId: string, me: string): Promise<BetRelation | null> {
  const m = await db.match.findUnique({
    where: { id: matchId },
    select: {
      clubId: true,
      createdById: true,
      players: { select: { userId: true, clubMember: { select: { userId: true } } } },
    },
  })
  if (!m) return null

  const participant = m.createdById === me || m.players.some((p) => (p.userId ?? p.clubMember?.userId) === me)
  if (participant) return { visible: true, participant: true, eligible: false }

  let related = false
  if (m.clubId) {
    related = !!(await db.clubMember.findFirst({ where: { clubId: m.clubId, userId: me, status: 'ACCEPTED' }, select: { id: true } }))
  } else {
    related = !!(await db.friendship.findFirst({
      where: {
        status: 'ACCEPTED',
        OR: [
          { requesterId: me, addresseeId: m.createdById },
          { requesterId: m.createdById, addresseeId: me },
        ],
      },
      select: { id: true },
    }))
  }
  return { visible: related, participant: false, eligible: related }
}

/** A felhasználó klubjai és barátai (a nyitott fogadások szűréséhez). */
export async function myCircle(db: Db, me: string): Promise<{ clubIds: string[]; friendIds: string[] }> {
  const [clubs, friends] = await Promise.all([
    db.clubMember.findMany({ where: { userId: me, status: 'ACCEPTED' }, select: { clubId: true } }),
    db.friendship.findMany({ where: { status: 'ACCEPTED', OR: [{ requesterId: me }, { addresseeId: me }] }, select: { requesterId: true, addresseeId: true } }),
  ])
  return {
    clubIds: clubs.map((c) => c.clubId),
    friendIds: friends.map((f) => (f.requesterId === me ? f.addresseeId : f.requesterId)),
  }
}