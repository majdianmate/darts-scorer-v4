import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'

export interface CandidateProfile { color: string | null; elo: number | null }

/** A megadott userek / klubtagok saját színe és ELO-ja (a csapatok automatikus színéhez és a kiegyensúlyozott random csapatokhoz). */
export const getCandidateProfiles = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(z.object({ userIds: z.array(z.string()).max(200), memberIds: z.array(z.string()).max(200) }))
  .handler(async ({ data }) => {
    const users: Record<string, CandidateProfile> = {}
    const members: Record<string, CandidateProfile> = {}

    if (data.userIds.length > 0) {
      const rows = await prisma.user.findMany({ where: { id: { in: data.userIds } }, select: { id: true, color: true, elo: true } })
      for (const r of rows) users[r.id] = { color: r.color ?? null, elo: r.elo ?? null }
    }
    if (data.memberIds.length > 0) {
      const rows = await prisma.clubMember.findMany({ where: { id: { in: data.memberIds } }, select: { id: true, user: { select: { color: true, elo: true } } } })
      for (const r of rows) if (r.user) members[r.id] = { color: r.user.color ?? null, elo: r.user.elo ?? null }
    }
    return { users, members }
  })