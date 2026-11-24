import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '../errors/club-error'
import { inviteMemberSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { assertNotBlocked, assertNotSelf, requireRole, requireUsers } from '../server/club-checks'
import { uniqueOr } from '../server/unique-or'

/** INVITE MEMBER: PENDING tag-sor, invitedById = te. Meghívhat bárki, aki legalább MEMBER. */
export const inviteMember = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(inviteMemberSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    await requireRole(data.clubId, me, 'MEMBER')
    assertNotSelf(me, data.userId)
    await requireUsers([data.userId])

    const existing = await prisma.clubMember.findFirst({ where: { clubId: data.clubId, userId: data.userId }, select: { status: true } })
    if (existing) throw new ClubError(existing.status === 'ACCEPTED' ? 'ALREADY_MEMBER' : 'ALREADY_INVITED')

    await assertNotBlocked(me, [data.userId])

    // ACTION
    return uniqueOr(
      'ALREADY_INVITED',
      prisma.clubMember.create({
        data: { clubId: data.clubId, userId: data.userId, role: 'MEMBER', status: 'PENDING', invitedById: me, createdById: me },
        select: { id: true },
      }),
    )
  })