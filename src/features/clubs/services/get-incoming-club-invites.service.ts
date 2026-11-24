import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '../server/authed'
import { incomingInviteSelect, type IncomingInvite } from '../types/club.types'

/** GET INCOMING INVITES: a nekem küldött, függő klub-meghívók (legújabb elöl). */
export const getIncomingClubInvites = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<IncomingInvite[]> => {
    // ACTION
    return prisma.clubMember.findMany({
      where: { userId: me, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      select: incomingInviteSelect,
    })
  })