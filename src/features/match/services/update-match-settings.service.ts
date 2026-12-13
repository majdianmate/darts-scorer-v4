import { createServerFn } from '@tanstack/react-start'
import type { Prisma } from '#/generated/prisma/client'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { MatchError } from '../errors/match-error'
import { updateMatchSchema } from '../schemas/update-match.schema'
import { requireMatchAccess } from '../server/match-access'
import { GAME_MODES } from '../settings/game-modes'
import { MATCH } from '../settings/match'
import { parseSettings } from '../settings/stored'

const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

/**
 * UPDATE MATCH SETTINGS: a futó meccs beállításai és a csapatok kinézete (név, szín, ikon).
 *  - csak a létrehozó és a játékosok, és csak futó meccsen
 *  - hogy mi módosítható, a beállítás-regiszterek (`edit`) szerint: az első kör után pl. a kezdőpont már zárolt
 *  - a játékosok és a körök nem változnak; a motor minden körnél az aktuális beállításokat olvassa
 */
export const updateMatchSettings = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(updateMatchSchema)
  .handler(async ({ data, context: { me } }) => {
    // CHECK
    await requireMatchAccess(data.matchId, me, 'score')

    // ACTION
    return prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT id FROM public.matches WHERE id = ${data.matchId}::uuid FOR UPDATE`

      const m = await tx.match.findUnique({
        where: { id: data.matchId },
        select: { gameMode: true, settings: true, status: true, version: true, state: true, teams: { select: { id: true } } },
      })
      if (!m) throw new MatchError('NOT_FOUND')
      if (m.status !== 'ONGOING') throw new MatchError('MATCH_LOCKED')

      const cur = parseSettings(m.gameMode, m.settings)
      if (data.game.mode !== cur.mode) throw new MatchError('INVALID_MATCH')
      const started = m.version > 0
      const kit = GAME_MODES[cur.mode].settings

      if (MATCH.lockedKeys(cur.match, data.match, started).length > 0 || kit.lockedKeys(cur.game, data.game.config, started).length > 0) {
        throw new MatchError('MATCH_LOCKED')
      }

      // "best of" csak páratlan lehet
      const next = { ...cur.match, ...Object.fromEntries(Object.entries(data.match).filter(([, v]) => v !== undefined)) }
      if (next.format === 'BEST_OF' && next.legs % 2 === 0) throw new MatchError('INVALID_MATCH')

      const own = new Set(m.teams.map((t) => t.id))
      const ids = data.teams.map((t) => t.id)
      if (ids.length !== own.size || new Set(ids).size !== ids.length || ids.some((i) => !own.has(i))) throw new MatchError('INVALID_MATCH')
      const colors = data.teams.map((t) => t.color.toLowerCase())
      if (new Set(colors).size !== colors.length) throw new MatchError('INVALID_MATCH')

      const raw = isRecord(m.settings) ? m.settings : {}
      const settings = { ...MATCH.withPatch(raw, data.match), game: kit.withPatch(raw.game, data.game.config) }

      // Az első kör előtt a kezdőpont módosítható: a már létrehozott kezdőállapotban is át kell írni a hátralévő pontot
      const startingScore = (settings.game as { startingScore?: unknown } | undefined)?.startingScore
      const state = m.state as { teams?: { remaining: number }[] } | null
      const stateData =
        !started && state?.teams && typeof startingScore === 'number'
          ? { state: { ...state, teams: state.teams.map((t) => ({ ...t, remaining: startingScore })) } as unknown as Prisma.InputJsonObject }
          : {}

      await tx.match.update({ where: { id: data.matchId }, data: { settings: settings as unknown as Prisma.InputJsonObject, ...stateData } })
      for (const t of data.teams) await tx.matchTeam.update({ where: { id: t.id }, data: { name: t.name, color: t.color, icon: t.icon } })

      return { id: data.matchId }
    })
  })