import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { createSquadSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { assertMembersInClub, requireRole } from '../server/club-checks'

/** CREATE SQUAD: bármelyik klubtag. A squad és a tagjai egyetlen nested create-tel jönnek létre. */
export const createSquad = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(createSquadSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    await requireRole(data.clubId, me, 'MEMBER')
    const memberIds = [...new Set(data.memberIds)]
    await assertMembersInClub(data.clubId, memberIds)

    // ACTION
    return prisma.clubSquad.create({
      data: {
        clubId: data.clubId,
        name: data.name,
        ...(data.color ? { color: data.color } : {}),
        icon: data.icon ?? null,
        createdById: me,
        updatedById: me,
        members: { create: memberIds.map((clubMemberId) => ({ clubMemberId })) },
      },
      select: { id: true },
    })
  })