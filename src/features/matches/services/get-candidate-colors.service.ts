import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'

/** A megadott userek / klubtagok saját színe (csak amelyiknek van). */
export const getCandidateColors = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ userIds: z.array(z.string()).max(16), memberIds: z.array(z.string()).max(16) }))
  .handler(async ({ data }) => {
    const users: Record<string, string> = {}
    const members: Record<string, string> = {}

    if (data.userIds.length > 0) {
      const rows = await prisma.user.findMany({ where: { id: { in: data.userIds } }, select: { id: true, color: true } })
      for (const r of rows) if (r.color) users[r.id] = r.color
    }
    if (data.memberIds.length > 0) {
      const rows = await prisma.clubMember.findMany({ where: { id: { in: data.memberIds } }, select: { id: true, user: { select: { color: true } } } })
      for (const r of rows) if (r.user?.color) members[r.id] = r.user.color
    }
    return { users, members }
  })