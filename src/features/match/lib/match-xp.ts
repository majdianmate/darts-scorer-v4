/** Egy pass-XP esemény a meccsről (a `pass_xp_events` egy sora): az `amount` a jóváírt, a `base` az XP Boost nélküli érték. */
export interface XpEvent { userId: string; passId: string; amount: number; base: number }

/** Egy játékos XP-je egy passon a meccsért: az összes jóváírt XP és ebből mennyi a boost miatti többlet. */
export interface PlayerXp { passId: string; xp: number; bonus: number }

/**
 * A meccs XP-je játékosonként (`match_players.id` → passonként). A napi bónusz nem a meccshez tartozik, ezért nincs benne.
 * A `bonus` a boost többlete (amount − base); boost nélkül 0. Aki nem kapott XP-t (vendég, nem rangsorolt meccs), az nincs a kimenetben.
 */
export function xpByPlayer(events: XpEvent[], players: { id: string; userId: string | null }[]): Record<string, PlayerXp[]> {
  const out: Record<string, PlayerXp[]> = {}
  for (const p of players) {
    if (!p.userId) continue
    const perPass = new Map<string, PlayerXp>()
    for (const e of events) {
      if (e.userId !== p.userId) continue
      const cur = perPass.get(e.passId) ?? { passId: e.passId, xp: 0, bonus: 0 }
      cur.xp += e.amount
      cur.bonus += e.amount - e.base
      perPass.set(e.passId, cur)
    }
    if (perPass.size > 0) out[p.id] = [...perPass.values()]
  }
  return out
}