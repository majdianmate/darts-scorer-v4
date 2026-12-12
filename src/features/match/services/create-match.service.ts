import { randomInt, randomUUID } from 'node:crypto'
import { createServerFn } from '@tanstack/react-start'
import { prisma } from '#/db'
import type { Prisma } from '#/generated/prisma/client'
import { ENGINES } from '../engine/engines'
import { MatchError } from '../errors/match-error'
import { createMatchSchema } from '../schemas/create-match.schema'
import { matchSource } from '../server/match-source'
import { isModeAvailable } from '../settings/game-modes'
import { MATCH } from '../settings/match'
import { storeSettings } from '../settings/stored'

/**
 * CREATE MATCH: klub-meccs (a klub tagjaiból) vagy barát-meccs (a barátaidból). A jogosultságot és a játékosokat
 * a `matchSource` middleware ellenőrzi és oldja fel (`context.roster`), a handler már csak menti a meccset.
 *  - csak olyan játékmód hozható létre, aminek már van szabálymotorja (`GAME_MODES[..].available`)
 *  - a csapatok és a játékosok id-ját előre generáljuk, így a kezdőállapot (`matches.state`) ugyanabban a tranzakcióban elkészül
 *  - RANDOM / PICK kezdőnél azonnal létrejön az 1. leg, a kezdőállapot és a kezdő csapat dob;
 *    BULL_OFF esetén a kezdő csapatot az első kör előtt döntik el (addig `starting_team_id` és `state` üres)
 *  - a beállítások (`settings`) a regiszterekből érkeznek, így új beállításhoz itt nem kell hozzányúlni
 */

/** A csapatok közös része a két forrásnál (a játékosok alakja eltér, azokat a `roster` adja). */
interface TeamInput {
  name: string
  color: string
  icon?: string | null
}

export const createMatch = createServerFn({ method: 'POST' })
  .middleware([matchSource])
  .validator(createMatchSchema)
  .handler(async ({ data, context: { me, roster } }) => {
    // CHECK
    if (!isModeAvailable(data.game.mode)) throw new MatchError('MODE_UNAVAILABLE')
    if (data.starter === 'PICK' && (data.startingTeam === undefined || data.startingTeam >= data.teams.length)) {
      throw new MatchError('INVALID_MATCH')
    }

    // ACTION
    // A két forrás csapat-tömbje külön típus (klubtag / user a játékosnál): a közös részre szűkítjük, így hívható a map
    const inputTeams: TeamInput[] = data.teams

    const teams = inputTeams.map((t, position) => ({
      id: randomUUID(),
      name: t.name,
      color: t.color,
      icon: t.icon ?? null,
      position,
      players: (roster[position] ?? []).map((who, playerPosition) => ({ id: randomUUID(), position: playerPosition, who })),
    }))

    const startIndex = data.starter === 'PICK' ? data.startingTeam : data.starter === 'RANDOM' ? randomInt(teams.length) : undefined
    const startingTeamId = startIndex === undefined ? null : (teams[startIndex]?.id ?? null)
    if (startIndex !== undefined && !startingTeamId) throw new MatchError('INVALID_MATCH')

    const engine = ENGINES[data.game.mode]
    const state = startingTeamId
      ? engine.initialState(
          teams.map((t) => ({ id: t.id, players: t.players.map((p) => p.id) })),
          startingTeamId,
          data.game.config as never,
        )
      : null

    return prisma.$transaction(async (tx) => {
      const match = await tx.match.create({
        data: {
          createdById: me,
          clubId: data.kind === 'CLUB' ? data.clubId : null,
          gameMode: data.game.mode,
          settings: storeSettings(MATCH.pick(data), data.game.config),
          startingTeamId,
          currentTeamId: startingTeamId,
          // undefined = a mező NULL marad (a Prisma a sima null-t Json mezőre nem fogadja el)
          state: state ? (state as unknown as Prisma.InputJsonObject) : undefined,
        },
        select: { id: true },
      })

      await tx.matchTeam.createMany({
        data: teams.map((t) => ({ id: t.id, matchId: match.id, name: t.name, color: t.color, icon: t.icon, position: t.position })),
      })
      await tx.matchPlayer.createMany({
        data: teams.flatMap((t) =>
          t.players.map((p) => ({
            id: p.id,
            matchId: match.id,
            teamId: t.id,
            userId: p.who.userId,
            clubMemberId: p.who.memberId,
            name: p.who.name,
            image: p.who.image,
            position: p.position,
          })),
        ),
      })
      if (startingTeamId) await tx.leg.create({ data: { matchId: match.id, number: 1, startingTeamId } })

      return { id: match.id }
    })
  })