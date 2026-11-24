import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { removeSquadSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { findSquad } from '../server/club-checks'

/** REMOVE SQUAD: bármelyik klubtag. A squad-tagságok kaszkádon át törlődnek. */
export const removeSquad = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(removeSquadSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const { squad } = await findSquad(data.squadId, me)

    // ACTION
    return prisma.clubSquad.delete({ where: { id: squad.id }, select: { id: true } })
  })