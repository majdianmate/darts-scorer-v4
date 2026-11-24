import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { ClubError } from '#/features/clubs/errors/club-error'
import { authed } from '#/features/clubs/server/authed'

/** A bejelentkezett user: azonosító, név, profilkép, pontbeviteli mód és ELO. */
export const getMe = createServerFn({ method: 'GET' })
  .middleware([authed])
  .handler(async ({ context: { me } }) => {
    const u = await prisma.user.findUnique({
      where: { id: me },
      select: { id: true, name: true, displayName: true, image: true, scoreEntry: true, elo: true },
    })
    if (!u) throw new ClubError('NOT_FOUND')
    return { id: u.id, name: u.displayName || u.name, image: u.image, scoreEntry: u.scoreEntry, elo: u.elo }
  })