import type { Prisma } from '#/generated/prisma/client'
import { boostedAmount } from '../lib/boost'
import { PASS_IDS, passDef, type PassId } from '../lib/passes'
import { computeMatchXp, dayKey, XP_KINDS, xpRef, type XpLine } from '../lib/xp'
import { availability } from '../lib/availability'

type Tx = Prisma.TransactionClient

/** Csak x01-ben van átlag és kiszálló, ezért az XP is csak ott jár (ugyanaz, mint a kiszálló kártyáknál). */
const XP_GAME_MODE = 'X01'

/**
 * Sorok jóváírása egy passra. A `ref` egyedi (`user_id, pass_id, ref`), ezért ami már megvan, azt nem fizeti újra (kétszer hívás, visszavonás + újra lezárás).
 * A pass_progress-be csak az újonnan létrejött események összege kerül.
 */
async function grantLines(tx: Tx, passId: PassId, rows: { line: XpLine; ref: string; matchId?: string }[]) {
  if (rows.length === 0) return
  const existing = await tx.passXpEvent.findMany({ where: { passId, ref: { in: rows.map((r) => r.ref) }, userId: { in: [...new Set(rows.map((r) => r.line.userId))] } }, select: { userId: true, ref: true } })
  const seen = new Set(existing.map((e) => `${e.userId}|${e.ref}`))
  const fresh = rows.filter((r) => !seen.has(`${r.line.userId}|${r.ref}`))
  if (fresh.length === 0) return

  // Akinek él az XP Boostja, annak a sor boostolt összeggel íródik (a `base` az eredeti marad); a visszavonás az `amount`-ot vonja le
  const active = await tx.passProgress.findMany({ where: { passId, userId: { in: [...new Set(fresh.map((r) => r.line.userId))] }, boostUntil: { gt: new Date() } }, select: { userId: true } })
  const boosted = new Set(active.map((p: { userId: string }) => p.userId))
  const amountOf = (r: (typeof fresh)[number]) => (boosted.has(r.line.userId) ? boostedAmount(r.line.amount) : r.line.amount)

  await tx.passXpEvent.createMany({
    data: fresh.map((r) => ({
      userId: r.line.userId,
      passId,
      source: XP_KINDS[r.line.kind].source,
      amount: amountOf(r),
      base: r.line.amount,
      boosted: boosted.has(r.line.userId),
      matchId: r.matchId ?? null,
      ref: r.ref,
    })),
    skipDuplicates: true,
  })

  const perUser = new Map<string, number>()
  for (const r of fresh) perUser.set(r.line.userId, (perUser.get(r.line.userId) ?? 0) + amountOf(r))
  for (const [userId, xp] of perUser) {
    await tx.passProgress.upsert({ where: { userId_passId: { userId, passId } }, create: { userId, passId, xp }, update: { xp: { increment: xp } } })
  }
}

/**
 * Meccs végi XP (az ELO és a Wolfram után, ugyanabban a tranzakcióban): helyezés + legnagyobb kiszálló + átlag + a nap első meccsének bónusza,
 * minden passra a saját szabályai szerint. Csak rangsorolt (eloApplied) x01 meccs számít, és csak regisztrált játékos kap.
 */
export async function awardMatchXp(tx: Tx, matchId: string): Promise<void> {
  const m = await tx.match.findUnique({
    where: { id: matchId },
    select: {
      status: true,
      gameMode: true,
      winnerTeamId: true,
      eloApplied: true,
      teams: { orderBy: { position: 'asc' }, select: { id: true, players: { select: { id: true, userId: true, clubMember: { select: { userId: true } } } } } },
      legs: { select: { id: true, winnerTeamId: true } },
      turns: { select: { legId: true, teamId: true, playerId: true, seq: true, score: true, dartsThrown: true } },
    },
  })
  if (!m || m.status !== 'ENDED' || !m.eloApplied || !m.winnerTeamId || m.gameMode !== XP_GAME_MODE) return

  // A győztes elöl, a többiek a megnyert legek szerint: ugyanaz a sorrend, mint a Wolfram jutalomnál
  const legsWon = (id: string) => m.legs.filter((l) => l.winnerTeamId === id).length
  const ranked = [...m.teams]
    .sort((a, b) => (a.id === m.winnerTeamId ? -1 : b.id === m.winnerTeamId ? 1 : legsWon(b.id) - legsWon(a.id)))
    .map((t) => ({ id: t.id, players: t.players.map((p) => ({ id: p.id, userId: p.userId ?? p.clubMember?.userId ?? null })) }))

  const today = dayKey()
  const users = [...new Set(ranked.flatMap((t) => t.players.map((p) => p.userId)).filter((u): u is string => !!u))]

  for (const passId of PASS_IDS) {
    // Lejárt pass (`endsAt`) már nem ad XP-t; az eddigi XP és a jutalmak megmaradnak
    if (availability(passDef(passId)).kind === 'ended') continue
    const rules = passDef(passId).xp
    const lines = computeMatchXp({ teams: ranked, legs: m.legs, turns: m.turns }, rules)
    const rows: { line: XpLine; ref: string; matchId?: string }[] = lines.map((line) => ({ line, ref: xpRef(line.kind, matchId), matchId }))
    // A napi bónusz a naphoz kötött (nem a meccshez): visszavonáskor nem törlődik, és naponta egyszer jár
    if (rules.daily > 0) for (const userId of users) rows.push({ line: { userId, kind: 'daily', amount: rules.daily }, ref: xpRef('daily', today) })
    await grantLines(tx, passId, rows)
  }
}

/** A meccs XP-jének visszavonása (lezárt meccs újranyitásakor): törli az eseményeket és levonja a pass_progress-ből; a napi bónusz marad. */
export async function revertMatchXp(tx: Tx, matchId: string): Promise<void> {
  const events = await tx.passXpEvent.findMany({ where: { matchId }, select: { userId: true, passId: true, amount: true } })
  if (events.length === 0) return
  await tx.passXpEvent.deleteMany({ where: { matchId } })
  const sums = new Map<string, { userId: string; passId: string; amount: number }>()
  for (const e of events) {
    const k = `${e.userId}|${e.passId}`
    const s = sums.get(k) ?? { userId: e.userId, passId: e.passId, amount: 0 }
    s.amount += e.amount
    sums.set(k, s)
  }
  for (const s of sums.values()) {
    await tx.passProgress.update({ where: { userId_passId: { userId: s.userId, passId: s.passId } }, data: { xp: { decrement: s.amount } } })
  }
}