import type { prisma } from '#/db'
import type { Prisma } from '#/generated/prisma/client'
import { gameOf } from '#/features/predictions/server/load-checkouts'
import type { AsOf } from '#/features/predictions/server/filters'
import { parseSettings } from '#/features/match/settings/stored'
import type { Metric, SubjectKind } from '../lib/claim'
import { offeredMetrics } from '../lib/pricing/spec'
import type { Side, Support } from '../lib/pricing/spec'

type Db = typeof prisma | Prisma.TransactionClient

export interface CtxPlayer {
  id: string
  name: string
  /** A regisztrált fiók (közvetlen, vagy a klubtag mögötti); null: vendég. */
  userId: string | null
  /** A meccs előtti ELO (lezárt, rangsorolt meccsnél). */
  eloBefore: number | null
}

export interface CtxTeam {
  id: string
  name: string
  color: string
  position: number
  players: CtxPlayer[]
}

/** Egy meccs fogadáshoz kellő adatai. */
export interface MatchCtx {
  id: string
  status: string
  version: number
  firstThrowAt: Date | null
  /** Lezárt meccsnél az "akkori" állapot határa: csak az ez előtt lezárt meccsekből tanul a modell (és nem a meccs maga). Élő meccsnél null. */
  asOf: AsOf | null
  createdById: string
  clubId: string | null
  clubName: string | null
  gameMode: string
  /** Az X01 játékmód kezdőpontszáma és kiszálló szabálya (más módnál alapérték, nem számít). */
  startingScore: number
  outMode: string
  legsToWin: number
  formatLabel: string
  teams: CtxTeam[]
  /** 1: minden csapat egy főből áll (egy az egy elleni meccs). */
  teamSize: number
  /** Az oldalak létszáma, ha egyformák (különben 0): a csapatos játékos-statisztikákhoz. */
  perSide: number
  support: Support
}

/** A meccs adatai a fogadásokhoz; null, ha nincs ilyen meccs. */
export async function loadMatchContext(db: Db, matchId: string): Promise<MatchCtx | null> {
  const m = await db.match.findUnique({
    where: { id: matchId },
    select: {
      id: true,
      status: true,
      version: true,
      endedAt: true,
      createdById: true,
      clubId: true,
      club: { select: { name: true } },
      gameMode: true,
      settings: true,
      turns: { where: { seq: 1 }, take: 1, select: { createdAt: true } },
      teams: {
        orderBy: { position: 'asc' },
        select: { id: true, name: true, color: true, position: true, players: { orderBy: { position: 'asc' }, select: { id: true, name: true, userId: true, eloBefore: true, clubMember: { select: { userId: true } } } } },
      },
    },
  })
  if (!m) return null

  const { match } = parseSettings(m.gameMode, m.settings)
  const game = gameOf(m.settings)
  const legsToWin = match.format === 'BEST_OF' ? Math.ceil(match.legs / 2) : match.legs
  const sets = match.setsToWin !== null
  const teams: CtxTeam[] = m.teams.map((t) => ({
    id: t.id,
    name: t.name,
    color: t.color,
    position: t.position,
    players: t.players.map((p) => ({ id: p.id, name: p.name, userId: p.userId ?? p.clubMember?.userId ?? null, eloBefore: p.eloBefore })),
  }))
  const sizes = teams.map((t) => t.players.length)
  const teamSize = sizes.length > 0 && sizes.every((s) => s === 1) ? 1 : 2
  const x01 = String(m.gameMode).toLowerCase() === 'x01'
  const perSide = sizes.length === 2 && sizes[0] === sizes[1] ? (sizes[0] ?? 0) : 0
  const support: Support = teams.length !== 2 || sizes.some((s) => s === 0) ? 'none' : sets || !x01 ? 'winner' : perSide > 0 && game.outMode === 'DOUBLE' ? 'full' : 'legs'

  return {
    id: m.id,
    status: m.status,
    version: m.version,
    firstThrowAt: m.turns.at(0)?.createdAt ?? null,
    asOf: m.status === 'ENDED' && (m.turns.at(0)?.createdAt ?? m.endedAt) ? { before: (m.turns.at(0)?.createdAt ?? m.endedAt) as Date, excludeId: m.id } : null,
    createdById: m.createdById,
    clubId: m.clubId,
    clubName: m.club?.name ?? null,
    gameMode: String(m.gameMode),
    startingScore: game.startingScore,
    outMode: game.outMode,
    legsToWin,
    formatLabel: sets ? `First to ${match.setsToWin} sets` : match.format === 'BEST_OF' ? `Best of ${match.legs}` : `First to ${legsToWin}`,
    teams,
    teamSize,
    perSide,
    support,
  }
}

/** Egy oldal (A / B) csapata. */
const teamOfSide = (ctx: MatchCtx, side: Side): CtxTeam | null => (side === 'A' ? (ctx.teams.at(0) ?? null) : side === 'B' ? (ctx.teams.at(1) ?? null) : null)

export interface Subject {
  kind: SubjectKind
  teamId: string | null
  playerId: string | null
  name: string
}

/** Az oldalhoz tartozó alany: egy fős csapatnál a játékos, többnél a csapat; a meccsnél maga a meccs. */
export function subjectOf(ctx: MatchCtx, side: Side): Subject | null {
  if (side === 'MATCH') return { kind: 'MATCH', teamId: null, playerId: null, name: 'Match' }
  const team = teamOfSide(ctx, side)
  if (!team) return null
  if (ctx.teamSize === 1) {
    const p = team.players.at(0)
    return p ? { kind: 'PLAYER', teamId: null, playerId: p.id, name: p.name } : null
  }
  return { kind: 'TEAM', teamId: team.id, playerId: null, name: team.name }
}

/** A kliens által küldött alany (típus + azonosító) célpontja: melyik oldal, csapatos meccs játékosánál a játékos helye. */
export function targetOf(ctx: MatchCtx, kind: SubjectKind, subjectId: string | null): { side: Side; slot?: number } | null {
  if (kind === 'MATCH') return { side: 'MATCH' }
  if (kind === 'TEAM') {
    const i = ctx.teams.findIndex((t) => t.id === subjectId)
    return i === 0 ? { side: 'A' } : i === 1 ? { side: 'B' } : null
  }
  const t = ctx.teams.findIndex((x) => x.players.some((p) => p.id === subjectId))
  if (t < 0 || t > 1) return null
  const side: Side = t === 0 ? 'A' : 'B'
  if (ctx.teamSize === 1) return { side }
  const idx = (ctx.teams.at(t)?.players ?? []).findIndex((p) => p.id === subjectId)
  return ctx.perSide > 0 ? { side, slot: t * ctx.perSide + idx } : null
}

/** A játékos-piac alanya (csapatos meccsen a `slot` játékosa); egyébként az oldal alanya. */
export function subjectOfSpec(ctx: MatchCtx, spec: { side: Side; slot?: number }): Subject | null {
  if (spec.slot !== undefined && ctx.perSide > 0) {
    const p = ctx.teams.at(Math.floor(spec.slot / ctx.perSide))?.players.at(spec.slot % ctx.perSide)
    return p ? { kind: 'PLAYER', teamId: null, playerId: p.id, name: p.name } : null
  }
  return subjectOf(ctx, spec.side)
}

/** A két oldal neve (egy fős csapatnál a játékosoké, különben a csapatoké). */
export function sideNames(ctx: MatchCtx): [string, string] {
  const name = (i: number) => (ctx.teamSize === 1 ? ctx.teams.at(i)?.players.at(0)?.name : ctx.teams.at(i)?.name) ?? (i === 0 ? 'A' : 'B')
  return [name(0), name(1)]
}

/** A választható alanyok és metrikáik az "új fogadás" ablakhoz (a támogatási szint és a szabályok szerint). */
export interface CatalogEntry {
  kind: SubjectKind
  id: string | null
  name: string
  metrics: Metric[]
}

export function catalogOf(ctx: MatchCtx): CatalogEntry[] {
  const entries: CatalogEntry[] = []
  const match = offeredMetrics(ctx.support, 'MATCH', ctx.teamSize)
  if (match.length > 0) entries.push({ kind: 'MATCH', id: null, name: 'Match', metrics: match })
  for (const side of ['A', 'B'] as const) {
    const s = subjectOf(ctx, side)
    if (!s) continue
    const metrics = offeredMetrics(ctx.support, s.kind, ctx.teamSize).filter((x) => x !== 'WINNER')
    if (metrics.length > 0) entries.push({ kind: s.kind, id: s.kind === 'PLAYER' ? s.playerId : s.teamId, name: s.name, metrics })
  }
  // Csapatos meccsen a játékosokra is lehet statisztikára fogadni (győztesre nem)
  if (ctx.teamSize >= 2 && ctx.perSide > 0) {
    const stats = offeredMetrics(ctx.support, 'PLAYER', ctx.teamSize)
    if (stats.length > 0) for (const t of ctx.teams) for (const p of t.players) entries.push({ kind: 'PLAYER', id: p.id, name: `${p.name} (${t.name})`, metrics: stats })
  }
  return entries
}
