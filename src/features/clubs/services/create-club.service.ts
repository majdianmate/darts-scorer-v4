import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { createClubSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { assertNotBlocked, requireUsers } from '../server/club-checks'

export const createClub = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(createClubSchema)
  .handler(async ({ data, context: { me } }) => {
    const invitees = [...new Set(data.userIds)].filter((id) => id !== me)
    await requireUsers(invitees)
    await assertNotBlocked(me, invitees)

    return prisma.club.create({
      data: {
        name: data.name,
        color: data.color,
        icon: data.icon ?? null,
        banner: data.banner ?? null,
        createdById: me,
        updatedById: me,
        members: {
          create: [
            { userId: me, role: 'LEADER', status: 'ACCEPTED', createdById: me },
            ...invitees.map((userId) => ({
              userId,
              role: 'MEMBER' as const,
              status: 'PENDING' as const,
              invitedById: me,
              createdById: me,
            })),
          ],
        },
      },
      select: { id: true },
    })
  })