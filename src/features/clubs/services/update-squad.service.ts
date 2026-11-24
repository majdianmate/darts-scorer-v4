import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import { updateSquadSchema } from '../schemas/club.schemas'
import { authed } from '../server/authed'
import { diff, findSquad } from '../server/club-checks'

/** UPDATE SQUAD: bármelyik klubtag. Csak a tényleg változó mezők íródnak, ha semmi, NO_CHANGES. */
export const updateSquad = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(updateSquadSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const { squad } = await findSquad(data.squadId, me)
    const changes = diff(
      { name: squad.name, color: squad.color, icon: squad.icon },
      { name: data.name, color: data.color, icon: data.icon },
    )

    // ACTION
    return prisma.clubSquad.update({ where: { id: squad.id }, data: { ...changes, updatedById: me }, select: { id: true } })
  })