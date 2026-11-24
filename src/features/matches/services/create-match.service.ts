import { randomInt } from 'node:crypto'
import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '#/features/clubs/errors/club-error'
import { authed } from '#/features/clubs/server/authed'
import { assertMembersInClub, requireRole, requireUsers } from '#/features/clubs/server/club-checks'
import { createMatchSchema } from '../schemas/match.schemas'
import { assertFriends, assertNoDuplicates } from '../server/match-checks'

interface Identity { memberId: string | null; userId: string | null; name: string; image: string | null }

/**
 * CREATE MATCH: klub-meccs (a klub tagjaiból) vagy barát-meccs (a barátaidból).
 *  - a csapatok, a játékosok és a dobási sorrend egyetlen nested create-tel jönnek létre
 *  - RANDOM / PICK kezdőnél azonnal létrejön az 1. leg is; BULL_OFF esetén a kezdő csapatot a meccs indulásakor döntik el
 *  - a gameConfig tartalmazza a kiszálló-kérdezés és a pontszám-animáció kapcsolóját is
 */
export const createMatch = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(createMatchSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    if (data.starter === 'PICK' && (data.startingTeam === undefined || data.startingTeam >= data.teams.length)) {
      throw new ClubError('INVALID_MATCH')
    }

    const refs = data.teams.flatMap((t) => t.players)
    const identities = new Map<string, Identity>()

    if (data.kind === 'CLUB') {
      if (!data.clubId) throw new ClubError('INVALID_MATCH')
      const memberIds = refs.map((r) => r.memberId)
      if (memberIds.some((m) => !m)) throw new ClubError('INVALID_MATCH')
      const ids = memberIds as string[]

      await requireRole(data.clubId, me, 'MEMBER')
      assertNoDuplicates(ids)
      await assertMembersInClub(data.clubId, ids)

      const rows = await prisma.clubMember.findMany({
        where: { id: { in: ids } },
        select: { id: true, userId: true, guestName: true, user: { select: { displayName: true, name: true, image: true } } },
      })
      for (const r of rows) {
        identities.set(r.id, {
          memberId: r.id,
          userId: r.userId,
          name: r.user?.displayName ?? r.user?.name ?? r.guestName ?? '',
          image: r.user?.image ?? null,
        })
      }
    } else {
      if (data.clubId) throw new ClubError('INVALID_MATCH')
      const userIds = refs.map((r) => r.userId)
      if (userIds.some((u) => !u)) throw new ClubError('INVALID_MATCH')
      const ids = userIds as string[]

      assertNoDuplicates(ids)
      await requireUsers(ids)
      await assertFriends(me, ids)

      const rows = await prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, displayName: true, name: true, image: true } })
      for (const r of rows) identities.set(r.id, { memberId: null, userId: r.id, name: r.displayName || r.name, image: r.image })
    }

    const keyOf = (r: { memberId?: string; userId?: string }) => (data.kind === 'CLUB' ? r.memberId : r.userId) as string

    // ACTION
    return prisma.$transaction(async (tx) => {
      const match = await tx.match.create({
        data: {
          createdById: me,
          clubId: data.kind === 'CLUB' ? data.clubId : null,
          gameMode: 'X01',
          matchFormat: data.format,
          numberOfLegs: data.legs,
          setsToWin: data.setsToWin,
          starterMode: data.starter,
          gameConfig: {
            startingScore: data.startingScore,
            inMode: data.inMode,
            outMode: data.outMode,
            askCheckout: data.askCheckout,
            celebrate: data.celebrate,
          },
          teams: {
            create: data.teams.map((t, order) => ({
              name: t.name,
              color: t.color,
              icon: t.icon ?? null,
              order,
              players: {
                create: t.players.map((p, playerOrder) => {
                  const who = identities.get(keyOf(p))
                  if (!who) throw new ClubError('INVALID_MATCH')
                  return { userId: who.userId, clubMemberId: who.memberId, name: who.name, image: who.image, order: playerOrder }
                }),
              },
            })),
          },
        },
        select: { id: true, teams: { select: { id: true, order: true }, orderBy: { order: 'asc' } } },
      })

      const startIndex = data.starter === 'PICK' ? data.startingTeam : data.starter === 'RANDOM' ? randomInt(data.teams.length) : undefined
      if (startIndex !== undefined) {
        const startingTeamId = match.teams[startIndex]?.id
        if (!startingTeamId) throw new ClubError('INVALID_MATCH')
        await tx.match.update({ where: { id: match.id }, data: { startingTeamId } })
        await tx.leg.create({ data: { matchId: match.id, number: 1, startingTeamId } })
      }

      return { id: match.id }
    })
  })