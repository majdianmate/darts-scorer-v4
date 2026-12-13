import type { XpRules } from './types'

/** Az XP három oka (a `pass_xp_events.source` oszlop értékei). */
export type XpSource = 'MATCH' | 'CHECKOUT' | 'DAILY'
/** Az XP-sor fajtája: ebből lesz az esemény egyedi kulcsa (`ref`) és a forrása. */
export type XpKind = 'place' | 'checkout' | 'average' | 'daily'

export const XP_KINDS: Record<XpKind, { source: XpSource; label: string }> = {
  place: { source: 'MATCH', label: 'Placement' },
  checkout: { source: 'CHECKOUT', label: 'Biggest checkout' },
  average: { source: 'MATCH', label: '3-dart average' },
  daily: { source: 'DAILY', label: 'First match of the day' },
}

export interface XpLine {
  userId: string
  kind: XpKind
  amount: number
  /** Az érték, amiből az XP lett (kiszálló, átlag, helyezés), a kijelzéshez. */
  detail?: number
}

export interface MatchXpInput {
  /** A csapatok HELYEZÉS szerinti sorrendben (a győztes elöl). */
  teams: { id: string; players: { id: string; userId: string | null }[] }[]
  legs: { id: string; winnerTeamId: string | null }[]
  turns: { legId: string; teamId: string; playerId: string; seq: number; score: number; dartsThrown: number }[]
}

/**
 * A meccs végi XP, tiszta számítás (nincs DB): helyezés + a legnagyobb kiszálló + az átlag. A napi bónuszt a szerver adja hozzá (ahhoz a dátum és a DB kell).
 * Csak regisztrált játékos kap XP-t (userId). ÚJ XP-OK = új ág ide, új `XpKind` fent és új szabály a `XpRules`-ban.
 */
export function computeMatchXp(input: MatchXpInput, rules: XpRules): XpLine[] {
  const lines: XpLine[] = []
  const userOfPlayer = new Map<string, string>()
  for (const t of input.teams) for (const p of t.players) if (p.userId) userOfPlayer.set(p.id, p.userId)

  // Helyezés
  const table = rules.placement[input.teams.length]
  if (table) {
    input.teams.forEach((team, place) => {
      const amount = table[place] ?? 0
      if (amount <= 0) return
      for (const userId of new Set(team.players.map((p) => userOfPlayer.get(p.id)).filter((u): u is string => !!u))) {
        lines.push({ userId, kind: 'place', amount, detail: place + 1 })
      }
    })
  }

  // Legnagyobb kiszálló: egy leg záró köre, ha a leget az a csapat nyerte, amelyik azt a kört dobta
  const winnerOf = new Map(input.legs.map((l) => [l.id, l.winnerTeamId]))
  const lastOfLeg = new Map<string, MatchXpInput['turns'][number]>()
  for (const t of input.turns) {
    const cur = lastOfLeg.get(t.legId)
    if (!cur || t.seq > cur.seq) lastOfLeg.set(t.legId, t)
  }
  const bestCheckout = new Map<string, number>()
  for (const [legId, t] of lastOfLeg) {
    const userId = userOfPlayer.get(t.playerId)
    if (!userId || winnerOf.get(legId) !== t.teamId) continue
    bestCheckout.set(userId, Math.max(bestCheckout.get(userId) ?? 0, t.score))
  }
  for (const [userId, best] of bestCheckout) {
    const amount = Math.min(rules.checkout.cap, Math.floor(best / rules.checkout.divisor))
    if (amount > 0) lines.push({ userId, kind: 'checkout', amount, detail: best })
  }

  // 3 nyilas átlag
  const sums = new Map<string, { score: number; darts: number }>()
  for (const t of input.turns) {
    const userId = userOfPlayer.get(t.playerId)
    if (!userId) continue
    const s = sums.get(userId) ?? { score: 0, darts: 0 }
    s.score += t.score
    s.darts += t.dartsThrown
    sums.set(userId, s)
  }
  for (const [userId, s] of sums) {
    if (s.darts < rules.average.minDarts) continue
    const avg = (s.score / s.darts) * 3
    const amount = Math.min(rules.average.cap, Math.floor(avg * rules.average.factor))
    if (amount > 0) lines.push({ userId, kind: 'average', amount, detail: Math.round(avg * 10) / 10 })
  }

  return lines
}

/** A nap kulcsa budapesti idő szerint (a napi bónusz egyediségéhez). */
export const dayKey = (d: Date = new Date()): string => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Budapest' }).format(d)

/** Az esemény egyedi kulcsa (`pass_xp_events.ref`): ugyanaz az esemény másodszor nem fizet. */
export const xpRef = (kind: XpKind, key: string): string => `${kind}:${key}`