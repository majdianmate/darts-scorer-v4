import type { Prisma } from '#/generated/prisma/client'

type Tx = Prisma.TransactionClient

/** Helyezés szerinti jutalom (Wolfram): 2 csapat 50 / 10, 3 csapat 50 / 25 / 10, 4 csapat 50 / 25 / 10 / 5. */
const REWARDS: Record<number, number[]> = {
  2: [50, 10],
  3: [50, 25, 10],
  4: [50, 25, 10, 5],
}
const PLACE = ['1st', '2nd', '3rd', '4th']

/**
 * A meccs végén (az ELO után, ugyanabban a tranzakcióban): helyezés szerinti jutalom a regisztrált játékosoknak.
 * Csak rangsorolt meccs (eloApplied) számít. Egyszer fut le: a `match:<id>` kulcs miatt a második hívás nem fizet újra
 * (kivéve, ha közben a meccset újranyitották: `revertMatchRewards` felszabadítja a kulcsot).
 */
export async function applyMatchRewards(tx: Tx, matchId: string) {
  const m = await tx.match.findUnique({
    where: { id: matchId },
    select: {
      status: true,
      winnerTeamId: true,
      eloApplied: true,
      teams: { orderBy: { position: 'asc' }, select: { id: true, players: { select: { userId: true, clubMember: { select: { userId: true } } } } } },
      legs: { select: { winnerTeamId: true } },
    },
  })
  if (!m || m.status !== 'ENDED' || !m.eloApplied || !m.winnerTeamId) return
  const table = REWARDS[m.teams.length]
  if (!table) return

  const legs = (id: string) => m.legs.filter((l) => l.winnerTeamId === id).length
  // A győztes elöl, a többiek a megnyert legek szerint (döntetlennél a csapatsorrend)
  const ranked = [...m.teams].sort((a, b) => (a.id === m.winnerTeamId ? -1 : b.id === m.winnerTeamId ? 1 : legs(b.id) - legs(a.id)))

  for (const [i, team] of ranked.entries()) {
    const amount = table[i]
    if (!amount) continue
    const users = new Set(team.players.map((p) => p.userId ?? p.clubMember?.userId).filter((u): u is string => !!u))
    for (const userId of users) {
      await tx.$queryRaw`SELECT public.wallet_apply(${userId}::uuid, ${amount}::int, 'MATCH_REWARD'::public.currency_kind, ${`Match result: ${PLACE[i]} place`}, ${matchId}::uuid, NULL::uuid, ${`match:${matchId}`}) AS balance`
    }
  }
}

/**
 * Újranyitott (visszavont) meccs: a kifizetett jutalom visszavonása, hogy az újabb befejezés újra fizethessen.
 * Az SQL-függvény (`revert_match_rewards`) negatív sort ír a főkönyvbe, és felszabadítja az eredeti kifizetés kulcsát;
 * ha a játékos már elköltötte a jutalmat, csak az egyenlegén lévő részt vonja le (nem megy 0 alá).
 */
export async function revertMatchRewards(tx: Tx, matchId: string) {
  await tx.$executeRaw`SELECT public.revert_match_rewards(${matchId}::uuid)`
}