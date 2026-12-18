import type { prisma } from '#/db'
import { makeHit } from '#/features/match/lib/board'
import type { AimTarget, BoardRing } from '#/features/match/lib/board'
import { TrainingError } from '../errors/training-error'
import {
  MODEL_SIGMA_MIN,
  isHit,
  roundsOf,
  targetsOf,
  trainingStats,
} from '../lib/training'
import type {
  TrainingDart,
  TrainingMode,
  TrainingSession,
  TrainingSessionSummary,
} from '../lib/training'

type Db = typeof prisma

/** Az adatbázis egy nyíl-sora. */
interface ThrowRow {
  round: number
  dartIndex: number
  targetRing: string | null
  targetNumber: number | null
  aimRing: string
  aimNumber: number | null
  aimX: number
  aimY: number
  landingRing: string
  landingNumber: number | null
  landingValue: number
  landingX: number
  landingY: number
  createdAt: Date
}
interface SessionRow {
  id: string
  mode: string
  startedAt: Date
  endedAt: Date | null
  throws: ThrowRow[]
}

const THROW_SELECT = {
  round: true,
  dartIndex: true,
  targetRing: true,
  targetNumber: true,
  aimRing: true,
  aimNumber: true,
  aimX: true,
  aimY: true,
  landingRing: true,
  landingNumber: true,
  landingValue: true,
  landingX: true,
  landingY: true,
  createdAt: true,
} as const

const ring = (v: string): BoardRing =>
  v === 'S' || v === 'D' || v === 'T' || v === 'SB' || v === 'DB' ? v : 'MISS'
const aimRing = (v: string): Exclude<BoardRing, 'MISS'> => {
  const r = ring(v)
  return r === 'MISS' ? 'S' : r
}

export const toDart = (r: ThrowRow): TrainingDart => ({
  round: r.round,
  dartIndex: r.dartIndex,
  ...(r.targetRing
    ? { target: { ring: aimRing(r.targetRing), number: r.targetNumber } }
    : {}),
  aim: { ring: aimRing(r.aimRing), number: r.aimNumber, x: r.aimX, y: r.aimY },
  landing: {
    ring: ring(r.landingRing),
    number: r.landingNumber,
    value: r.landingValue,
    x: r.landingX,
    y: r.landingY,
  },
  createdAt: r.createdAt.getTime(),
})

const toSession = (s: SessionRow): TrainingSession => ({
  id: s.id,
  mode: s.mode === 'TARGET' ? 'TARGET' : 'FREE',
  startedAt: s.startedAt.getTime(),
  endedAt: s.endedAt?.getTime() ?? null,
  darts: s.throws.map(toDart),
})

function summarize(s: SessionRow): TrainingSessionSummary {
  const dto = toSession(s)
  const stats = trainingStats(dto.darts)
  return {
    id: dto.id,
    mode: dto.mode,
    startedAt: dto.startedAt,
    endedAt: dto.endedAt,
    darts: dto.darts.length,
    rounds: roundsOf(dto.darts).length,
    hitRate: stats.hitRate,
    avgDistMm: stats.avgDistMm,
    targets: targetsOf(dto.darts),
  }
}

export interface DartInput {
  dartIndex: number
  target?:
    { ring: Exclude<BoardRing, 'MISS'>; number: number | null } | undefined
  aim: {
    x: number
    y: number
    ring: Exclude<BoardRing, 'MISS'>
    number: number | null
  }
  landing: {
    x: number
    y: number
    ring: BoardRing
    number: number | null
    value: number
  }
  createdAt: number
}
export interface SaveRoundInput {
  sessionId: string
  mode: TrainingMode
  startedAt: number
  round: number
  darts: DartInput[]
}

/** A gyűrű + szám és az érték összhangja (a kliensre nem bízzuk a pontszámot). */
function assertConsistent(d: DartInput) {
  const a = d.aim
  const l = d.landing
  if ((a.ring === 'S' || a.ring === 'D' || a.ring === 'T') && a.number === null)
    throw new TrainingError('INVALID')
  if ((l.ring === 'S' || l.ring === 'D' || l.ring === 'T') && l.number === null)
    throw new TrainingError('INVALID')
  if (makeHit(l.ring, l.number).value !== l.value)
    throw new TrainingError('INVALID')
}

/** Egy kör mentése; ha még nincs session, ez hozza létre (így nem marad üres edzés). Az újraküldés biztonságos (nem duplikál). */
export async function saveRound(
  db: Db,
  me: string,
  input: SaveRoundInput,
): Promise<{ sessionId: string; darts: TrainingDart[] }> {
  if (new Set(input.darts.map((d) => d.dartIndex)).size !== input.darts.length)
    throw new TrainingError('INVALID')
  input.darts.forEach(assertConsistent)
  return db.$transaction(async (tx) => {
    // A kliens adja az azonosítót (az első kör újraküldése így nem hoz létre második edzést).
    const sessionId = input.sessionId
    const s = await tx.trainingSession.findUnique({
      where: { id: sessionId },
      select: { userId: true, endedAt: true },
    })
    if (s) {
      if (s.userId !== me) throw new TrainingError('NOT_FOUND')
      if (s.endedAt) throw new TrainingError('INVALID')
    } else {
      await tx.trainingSession.create({
        data: {
          id: sessionId,
          userId: me,
          mode: input.mode,
          startedAt: new Date(Math.min(input.startedAt, Date.now())),
        },
      })
    }
    await tx.trainingThrow.createMany({
      skipDuplicates: true,
      data: input.darts.map((d) => ({
        sessionId,
        userId: me,
        round: input.round,
        dartIndex: d.dartIndex,
        targetRing: d.target?.ring ?? null,
        targetNumber: d.target?.number ?? null,
        aimRing: d.aim.ring,
        aimNumber: d.aim.number,
        aimX: d.aim.x,
        aimY: d.aim.y,
        landingRing: d.landing.ring,
        landingNumber: d.landing.number,
        landingValue: d.landing.value,
        landingX: d.landing.x,
        landingY: d.landing.y,
        createdAt: new Date(Math.min(d.createdAt, Date.now())),
      })),
    })
    const rows = await tx.trainingThrow.findMany({
      where: { sessionId, round: input.round },
      orderBy: { dartIndex: 'asc' },
      select: THROW_SELECT,
    })
    return { sessionId, darts: rows.map(toDart) }
  })
}

export async function undoRound(
  db: Db,
  me: string,
  sessionId: string,
  round: number,
): Promise<void> {
  const s = await db.trainingSession.findFirst({
    where: { id: sessionId, userId: me },
    select: { id: true },
  })
  if (!s) throw new TrainingError('NOT_FOUND')
  await db.trainingThrow.deleteMany({ where: { sessionId, round } })
}

/** Lezárás; ha nincs benne nyíl, a session törlődik (nem marad üres edzés). */
export async function finishSession(
  db: Db,
  me: string,
  sessionId: string,
): Promise<{ id: string; deleted: boolean }> {
  const s = await db.trainingSession.findFirst({
    where: { id: sessionId, userId: me },
    select: { id: true, endedAt: true, _count: { select: { throws: true } } },
  })
  if (!s) throw new TrainingError('NOT_FOUND')
  if (s._count.throws === 0) {
    await db.trainingSession.delete({ where: { id: sessionId } })
    return { id: sessionId, deleted: true }
  }
  if (!s.endedAt)
    await db.trainingSession.update({
      where: { id: sessionId },
      data: { endedAt: new Date() },
    })
  return { id: sessionId, deleted: false }
}

export async function deleteSession(
  db: Db,
  me: string,
  sessionId: string,
): Promise<void> {
  const r = await db.trainingSession.deleteMany({
    where: { id: sessionId, userId: me },
  })
  if (r.count === 0) throw new TrainingError('NOT_FOUND')
}

export async function getSession(
  db: Db,
  me: string,
  sessionId: string,
): Promise<TrainingSession> {
  const s = await db.trainingSession.findFirst({
    where: { id: sessionId, userId: me },
    select: {
      id: true,
      mode: true,
      startedAt: true,
      endedAt: true,
      throws: {
        orderBy: [{ round: 'asc' }, { dartIndex: 'asc' }],
        select: THROW_SELECT,
      },
    },
  })
  if (!s) throw new TrainingError('NOT_FOUND')
  return toSession(s)
}

/** A félbehagyott (nem lezárt, 12 órán belüli) edzés az adott módban: ide lehet visszatérni. */
export async function getActiveSession(
  db: Db,
  me: string,
  mode: TrainingMode,
): Promise<TrainingSession | null> {
  const s = await db.trainingSession.findFirst({
    where: {
      userId: me,
      mode,
      endedAt: null,
      startedAt: { gt: new Date(Date.now() - 12 * 3600_000) },
      throws: { some: {} },
    },
    orderBy: { startedAt: 'desc' },
    select: {
      id: true,
      mode: true,
      startedAt: true,
      endedAt: true,
      throws: {
        orderBy: [{ round: 'asc' }, { dartIndex: 'asc' }],
        select: THROW_SELECT,
      },
    },
  })
  return s ? toSession(s) : null
}

export interface TrainingHome {
  model: { trainingDarts: number; matchDarts: number; sigmaMm: number | null }
  sessions: TrainingSessionSummary[]
  active: { id: string; mode: TrainingMode } | null
}

interface MatchDartRow {
  x: number
  y: number
  ax: number | null
  ay: number | null
  total: number
}

/** Az edzés főoldala: a modell számai (edzés + meccs nyilak) és a korábbi edzések. */
export async function getHome(db: Db, me: string): Promise<TrainingHome> {
  const [sessions, trainingDarts, trainingRows, matchRows] = await Promise.all([
    db.trainingSession.findMany({
      where: { userId: me, throws: { some: {} } },
      orderBy: { startedAt: 'desc' },
      take: 30,
      select: {
        id: true,
        mode: true,
        startedAt: true,
        endedAt: true,
        throws: {
          orderBy: [{ round: 'asc' }, { dartIndex: 'asc' }],
          select: THROW_SELECT,
        },
      },
    }),
    db.trainingThrow.count({ where: { userId: me } }),
    db.trainingThrow.findMany({
      where: { userId: me },
      orderBy: { createdAt: 'desc' },
      take: 3000,
      select: THROW_SELECT,
    }),
    db.$queryRaw<MatchDartRow[]>`
      SELECT (d->>'x')::float AS x, (d->>'y')::float AS y, (d->>'aimX')::float AS ax, (d->>'aimY')::float AS ay, (count(*) OVER ())::int AS total
      FROM public.turns t
      JOIN public.match_players mp ON mp.id = t.player_id
      CROSS JOIN LATERAL jsonb_array_elements(CASE WHEN jsonb_typeof(t.darts) = 'array' THEN t.darts ELSE '[]'::jsonb END) d
      WHERE mp.user_id = ${me}::uuid AND d->>'x' IS NOT NULL
      ORDER BY t.created_at DESC
      LIMIT 3000`,
  ])
  // A szórást az edzés- és a meccs-nyilakból együtt becsüljük (csak ahol a cél is ismert).
  const pooled: TrainingDart[] = trainingRows.map(toDart)
  for (const m of matchRows) {
    if (m.ax === null || m.ay === null) continue
    const at = { x: m.ax, y: m.ay }
    pooled.push({
      round: 0,
      dartIndex: 0,
      aim: { ring: 'S', number: null, ...at },
      landing: { ring: 'MISS', number: null, value: 0, x: m.x, y: m.y },
      createdAt: 0,
    })
  }
  const sigmaMm = trainingStats(pooled, MODEL_SIGMA_MIN).sigmaMm
  const open = sessions.find(
    (s) =>
      s.endedAt === null && Date.now() - s.startedAt.getTime() < 12 * 3600_000,
  )
  return {
    model: { trainingDarts, matchDarts: matchRows.at(0)?.total ?? 0, sigmaMm },
    sessions: sessions.map(summarize),
    active: open
      ? { id: open.id, mode: open.mode === 'TARGET' ? 'TARGET' : 'FREE' }
      : null,
  }
}

export type { AimTarget }
export { isHit }
