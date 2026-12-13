import { prisma } from '#/db'
import type { Prisma } from '#/generated/prisma/client'
import type { TurnRow } from '#/features/match/lib/match-view'
import { matchStats } from '#/features/match/lib/match-stats'
import { parseSettings } from '#/features/match/settings/stored'
import type { Metric, SubjectKind } from '../lib/claim'
import { metricValue } from '../lib/evaluate'
import { ODDS, type OddsContext, type Prior } from '../lib/odds'

type Db = typeof prisma | Prisma.TransactionClient

/** Hány korábbi meccsből számolunk játékosonként. */
const HISTORY = 12
/** Egy játékos 180-ainak alap-várható száma meccsenként (kevés adatnál erre húz). */
const LAMBDA_PER_PLAYER = 0.12

const series = (values: number[]): Prior => {
  const n = values.length
  if (n === 0) return { n: 0, mean: 0, sd: 0 }
  const mean = values.reduce((a, v) => a + v, 0) / n
  const variance = n > 1 ? values.reduce((a, v) => a + (v - mean) ** 2, 0) / (n - 1) : 0
  return { n, mean, sd: Math.sqrt(variance) }
}

/** A csapat átlag ELO-ja (hiányzó ELO: 1000). */
const teamElo = (t: { players: { user: { elo: number } | null }[] }) => (t.players.length ? t.players.reduce((a, p) => a + (p.user?.elo ?? 1000), 0) / t.players.length : 1000)

/**
 * A szorzó-számításhoz kell adatok egy állításhoz: az alany eddigi statisztikája (utolsó 12 lejátszott meccs),
 * a csapat győzelmi esélye (ELO-ból), a várható 180-ak száma, a meccs hossza.
 * Regisztrálatlan játékosnál / új játékosnál nincs előélet: ilyenkor az alapértékek számítanak (lásd lib/odds.ts).
 */
export async function loadOddsContext(db: Db, p: { matchId: string; kind: SubjectKind; subjectId: string | null; metric: Metric }): Promise<OddsContext> {
  const m = await db.match.findUnique({
    where: { id: p.matchId },
    select: {
      gameMode: true,
      settings: true,
      teams: {
        orderBy: { position: 'asc' },
        select: {
          id: true,
          players: { select: { id: true, userId: true, clubMember: { select: { userId: true } }, user: { select: { elo: true } } } },
        },
      },
    },
  })
  if (!m) return {}

  const { match } = parseSettings(m.gameMode, m.settings)
  const legsToWin = match.format === 'BEST_OF' ? Math.ceil(match.legs / 2) : match.legs
  const ctx: OddsContext = { legsToWin }

  // A csapat győzelmi esélye: az ELO-különbségből (több csapatnál a többiek átlagával szemben)
  if (p.metric === 'WINNER') {
    const own = m.teams.find((t) => t.id === p.subjectId)
    const others = m.teams.filter((t) => t.id !== p.subjectId)
    if (own && others.length) {
      const opp = others.reduce((a, t) => a + teamElo(t), 0) / others.length
      ctx.pWin = 1 / (1 + 10 ** ((opp - teamElo(own)) / 400))
    }
    return ctx
  }

  const all = m.teams.flatMap((t) => t.players)
  const subject = p.kind === 'PLAYER' ? all.filter((x) => x.id === p.subjectId) : p.kind === 'TEAM' ? (m.teams.find((t) => t.id === p.subjectId)?.players ?? []) : all
  const uidOf = (x: { userId: string | null; clubMember: { userId: string | null } | null }) => x.userId ?? x.clubMember?.userId ?? null
  const userIds = [...new Set(subject.map(uidOf).filter((u): u is string => !!u))]
  const wantsPrior = p.metric !== 'FINAL_LEGS'

  const valuesByUser = new Map<string, number[]>()
  if (wantsPrior && userIds.length) {
    const hist = await db.match.findMany({
      where: {
        status: 'ENDED',
        id: { not: p.matchId },
        players: { some: { OR: [{ userId: { in: userIds } }, { clubMember: { userId: { in: userIds } } }] } },
      },
      orderBy: { endedAt: 'desc' },
      take: HISTORY,
      select: {
        id: true,
        gameMode: true,
        settings: true,
        winnerTeamId: true,
        teams: { select: { id: true, players: { select: { id: true } } } },
        players: { select: { id: true, userId: true, clubMember: { select: { userId: true } } } },
        turns: { orderBy: { seq: 'asc' }, select: { teamId: true, playerId: true, score: true, darts: true, dartsThrown: true, forced: true, checkoutAttempts: true } },
      },
    })
    for (const h of hist) {
      const stats = matchStats({ id: h.id, game: parseSettings(h.gameMode, h.settings).game, teams: h.teams, turns: h.turns as unknown as TurnRow[] } as unknown as Parameters<typeof matchStats>[0])
      for (const hp of h.players) {
        const u = uidOf(hp)
        if (!u || !userIds.includes(u)) continue
        const v = metricValue({ subjectKind: 'PLAYER', teamId: null, playerId: hp.id, metric: p.metric, op: null, line: null }, { stats, winnerTeamId: h.winnerTeamId })
        if (v !== null) valuesByUser.set(u, [...(valuesByUser.get(u) ?? []), v])
      }
    }
  }

  const per = subject.map((x) => {
    const u = uidOf(x)
    return u ? series(valuesByUser.get(u) ?? []) : series([])
  })

  if (p.metric === 'HAS_180') {
    // Várható 180-ak száma az alanyon: a játékosok (előélet felé húzott) rátáinak összege
    ctx.lambda180 = per.reduce((a, s) => a + (s.n * s.mean + ODDS.shrinkK * LAMBDA_PER_PLAYER) / (s.n + ODDS.shrinkK), 0) || undefined
    return ctx
  }

  if (wantsPrior && per.length > 0 && per.every((s) => s.n > 0)) {
    const n = Math.min(...per.map((s) => s.n))
    const avg = (f: (s: Prior) => number) => per.reduce((a, s) => a + f(s), 0) / per.length
    if (p.metric === 'DARTS_THROWN' || p.metric === 'SCORES_100') {
      ctx.prior = { n, mean: per.reduce((a, s) => a + s.mean, 0), sd: Math.sqrt(per.reduce((a, s) => a + s.sd ** 2, 0)) }
    } else if (p.metric === 'HIGHEST_CHECKOUT') {
      ctx.prior = { n, mean: Math.max(...per.map((s) => s.mean)), sd: avg((s) => s.sd) }
    } else {
      ctx.prior = { n, mean: avg((s) => s.mean), sd: avg((s) => s.sd) }
    }
  }
  return ctx
}