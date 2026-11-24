import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { authed } from '../server/authed'
import { sentInviteSelect, type SentInvite } from '../types/club.types'

/** GET SENT INVITES: az általam küldött, még függő meghívók azokban a klubokban, ahol még tag vagyok. */
export const getSentClubInvites = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }): Promise<SentInvite[]> => {
    // ACTION
    return prisma.clubMember.findMany({
      where: {
        invitedById: me,
        status: 'PENDING',
        club: { members: { some: { userId: me, status: 'ACCEPTED' } } },
      },
      orderBy: { createdAt: 'desc' },
      select: sentInviteSelect,
    })
  })