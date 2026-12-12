import { createMiddleware } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { MatchError } from '../errors/match-error'
import { id } from '../schemas/primitives'
import { assertClubMember, assertFriends, assertMembersInClub, assertNoDuplicates, assertUsersExist } from './match-checks'

/**
 * A meccs forrása és játékosai, middleware-ként: a meccs-létrehozás `.middleware([matchSource])` listájába kerül,
 * a handler már csak a mentést végzi. A forrás szabja meg, ki lehet a meccs játékosa:
 *  - CLUB: a játékosok a klub elfogadott tagjai (vendég is lehet), és te is tag vagy (klubtagság nélkül NOT_CLUB_MEMBER)
 *  - FRIENDS: a játékosok te és az elfogadott barátaid
 * Mindkettőnél egy játékos csak egyszer szerepelhet a meccsen.
 *
 * Context: `roster` = a csapatonkénti játékosok feloldva (név, kép, userId, memberId), a bemenet `teams` sorrendjében.
 * ÚJ FORRÁS (pl. torna, nyilvános lobby) = egy új ág a `sourceInput`-ba, egy új feloldó, és egy `kind` a createMatchSchema-ban.
 */

/** A meccs egy játékosa a létrehozáskor: a név és a kép pillanatképként másolódik a meccsre. */
export interface Identity { memberId: string | null; userId: string | null; name: string; image: string | null }

/** Csapatonként a játékosok, a bemenet sorrendjében. */
export type Roster = Identity[][]

const teams = <P extends z.ZodType>(player: P) => z.array(z.looseObject({ players: z.array(player).min(1).max(4) })).min(2).max(4)

/**
 * A forrásnak megfelelő alak. FONTOS: `looseObject`, mert a middleware validátora átadja a kimenetét a handlernek;
 * egy szigorú `z.object` kiszedné a többi mezőt (csapatnév, szín, beállítások), és a létrehozás elbukna.
 * Klub-meccsnél klub (`clubId`) és tagok (`memberId`), barát-meccsnél userek (`userId`), klub nélkül.
 */
const sourceInput = z.discriminatedUnion('kind', [
  z.looseObject({ kind: z.literal('CLUB'), clubId: id, teams: teams(z.object({ memberId: id })) }),
  z.looseObject({ kind: z.literal('FRIENDS'), clubId: z.never().optional(), teams: teams(z.object({ userId: id })) }),
])

type ClubInput = Extract<z.output<typeof sourceInput>, { kind: 'CLUB' }>
type FriendsInput = Extract<z.output<typeof sourceInput>, { kind: 'FRIENDS' }>

/** Klub-meccs: a klub elfogadott tagjai (vendég is). */
async function clubRoster(data: ClubInput, me: string): Promise<Roster> {
  const ids = data.teams.flatMap((t) => t.players.map((p) => p.memberId))

  await assertClubMember(data.clubId, me)
  assertNoDuplicates(ids)
  await assertMembersInClub(data.clubId, ids)

  const rows = await prisma.clubMember.findMany({
    where: { id: { in: ids } },
    select: { id: true, userId: true, guestName: true, user: { select: { displayName: true, name: true, image: true } } },
  })
  const byId = new Map<string, Identity>(
    rows.map((r) => [
      r.id,
      { memberId: r.id, userId: r.userId, name: r.user?.displayName ?? r.user?.name ?? r.guestName ?? '', image: r.user?.image ?? null },
    ]),
  )
  return data.teams.map((t) => t.players.map((p) => byId.get(p.memberId) ?? fail()))
}

/** Barát-meccs: te és az elfogadott barátaid. */
async function friendsRoster(data: FriendsInput, me: string): Promise<Roster> {
  const ids = data.teams.flatMap((t) => t.players.map((p) => p.userId))

  assertNoDuplicates(ids)
  await assertUsersExist(ids)
  await assertFriends(me, ids)

  const rows = await prisma.user.findMany({ where: { id: { in: ids } }, select: { id: true, displayName: true, name: true, image: true } })
  const byId = new Map<string, Identity>(rows.map((r) => [r.id, { memberId: null, userId: r.id, name: r.displayName || r.name, image: r.image }]))
  return data.teams.map((t) => t.players.map((p) => byId.get(p.userId) ?? fail()))
}

const fail = (): never => {
  throw new MatchError('INVALID_PLAYER')
}

export const matchSource = createMiddleware({ type: 'function' })
  .middleware([authed])
  .validator(sourceInput)
  .server(async ({ next, data, context: { me } }) => {
    const roster = data.kind === 'CLUB' ? await clubRoster(data, me) : await friendsRoster(data, me)
    return next({ context: { roster } })
  })