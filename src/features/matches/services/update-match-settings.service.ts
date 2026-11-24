import { createServerFn } from '@tanstack/react-start'
import type { Prisma } from '#/generated/prisma/client'
import { prisma } from '#/db'
import { ClubError } from '#/features/clubs/errors/club-error'
import { authed } from '#/features/clubs/server/authed'
import { x01Config } from '../lib/match-view'
import { updateMatchSettingsSchema } from '../schemas/match-update.schemas'
import { requireMatchPlayer } from '../server/match-checks'

/**
 * UPDATE MATCH SETTINGS: a meccs beállításai és a csapatok kinézete (név, szín, ikon).
 *  - csak játékos / létrehozó, és csak futó meccsen
 *  - a kezdőpont és az in mód az első kör után zárolva van
 *  - a kiszálló-kérdezés és a pontszám-animáció meccs közben is átkapcsolható
 */
export const updateMatchSettings = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(updateMatchSettingsSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    const match = await requireMatchPlayer(data.matchId, me)
    if (match.status !== 'ONGOING') throw new ClubError('MATCH_LOCKED')

    const current = x01Config(match.gameConfig)
    if (match._count.turns > 0 && (data.startingScore !== current.startingScore || data.inMode !== current.inMode)) {
      throw new ClubError('MATCH_LOCKED')
    }

    const own = new Set(match.teams.map((t) => t.id))
    const ids = data.teams.map((t) => t.id)
    if (ids.length !== own.size || new Set(ids).size !== ids.length || ids.some((i) => !own.has(i))) throw new ClubError('INVALID_MATCH')

    const colors = data.teams.map((t) => t.color.toLowerCase())
    if (new Set(colors).size !== colors.length) throw new ClubError('INVALID_MATCH')

    // ACTION
    const base = match.gameConfig && typeof match.gameConfig === 'object' && !Array.isArray(match.gameConfig) ? (match.gameConfig as Prisma.InputJsonObject) : {}
    const gameConfig: Prisma.InputJsonObject = {
      ...base,
      startingScore: data.startingScore,
      inMode: data.inMode,
      outMode: data.outMode,
      ...(data.askCheckout === undefined ? {} : { askCheckout: data.askCheckout }),
      ...(data.celebrate === undefined ? {} : { celebrate: data.celebrate }),
    }

    await prisma.$transaction([
      prisma.match.update({
        where: { id: match.id },
        data: { matchFormat: data.format, numberOfLegs: data.legs, setsToWin: data.setsToWin, gameConfig },
      }),
      ...data.teams.map((t) => prisma.matchTeam.update({ where: { id: t.id }, data: { name: t.name, color: t.color, icon: t.icon } })),
    ])

    return { id: match.id }
  })