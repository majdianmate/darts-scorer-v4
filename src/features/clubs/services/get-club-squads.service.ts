import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '../server/authed';
// ⚠ Az `authed` importot másold át a services/get-me.service.ts-ből:

export interface ClubSquadItem { id: string; name: string; icon: string | null; color: string; memberIds: string[] }

export const getClubSquads = createServerFn({ method: 'GET' })
  .middleware([authed])
  .validator(z.object({ clubId: z.string() }))
  .handler(async ({ data, context: { me } }): Promise<ClubSquadItem[]> => {
    // CHECK: elfogadott klubtag
    const member = await prisma.clubMember.findFirst({ where: { clubId: data.clubId, userId: me.id, status: 'ACCEPTED' }, select: { id: true } })
    if (!member) return []
    // ACTION
    const rows = await prisma.clubSquad.findMany({
      where: { clubId: data.clubId },
      select: { id: true, name: true, icon: true, color: true, members: { select: { clubMemberId: true } } },
      orderBy: { name: 'asc' },
    })
    return rows.map((s) => ({ id: s.id, name: s.name, icon: s.icon, color: s.color, memberIds: s.members.map((m) => m.clubMemberId) }))
  })