import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '../server/authed'
import { clubArgs, toClub, type MyClub } from '../types/club.types'

/** A klubjaim (elfogadott tagság) teljes Club adattal + az én rangom, név szerint rendezve. */
export const getClubs = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<MyClub[]> => {
    // ACTION
    const rows = await prisma.clubMember.findMany({
      where: { userId: me, status: 'ACCEPTED' },
      select: { id: true, role: true, club: clubArgs },
    })
    return rows
      .map((r) => ({ ...toClub(r.club), myRole: r.role, myMemberId: r.id }))
      .sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()) || a.id.localeCompare(b.id))
  })