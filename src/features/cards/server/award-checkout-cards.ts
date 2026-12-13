import type { Prisma } from '#/generated/prisma/client'
import { isCheckoutValue, type StoredDart } from '../lib/checkout-cards'

type Tx = Prisma.TransactionClient

/** Egy megszerzett kártya: a kliens ebből mutatja az értesítést (annak, aki a pontot beírta). */
export interface CardAward {
  userId: string
  playerName: string
  value: number
  /** Hány példánya van most (1 = új kártya, ≥ 2 = felesleg, ami Wolframra váltható). */
  copies: number
  isNew: boolean
}

/** Csak az x01 legek záró köre számít (a kiszálló értéke = a záró kör pontja). */
const CARD_GAME_MODE = 'X01'

/**
 * Egy leg lezárásakor (a kör mentésének tranzakciójában, a `visit.legWon` ágban): a záró kör játékosa megkapja a kiszálló kártyáját.
 *  - csak regisztrált (vagy klubtagként fiókhoz kötött) játékos kap kártyát; a vendég nem
 *  - egy leg egy játékosnak egyszer ad kártyát (`checkout_card_awards`), így a visszavonás + újra beírás nem ad kétszer
 *  - ha már megvan a kártya, a példányszám nő (a felesleget a játékos a Cards oldalon Wolframra válthatja)
 *  - a nyilak (ha megadták) és a nyílszám az awards sorba kerül: a kártyán ebből látszik, hogyan szállt ki
 * Visszatérés: a kapott kártya, vagy `null`, ha most nem járt kártya.
 */
export async function awardCheckoutCard(
  tx: Tx,
  input: { gameMode: string; legId: string; playerId: string; score: number; darts?: readonly StoredDart[] | null; dartsThrown?: number | null },
): Promise<CardAward | null> {
  if (input.gameMode !== CARD_GAME_MODE || !isCheckoutValue(input.score)) return null

  const player = await tx.matchPlayer.findUnique({ where: { id: input.playerId }, select: { name: true, userId: true, clubMember: { select: { userId: true } } } })
  const userId = player?.userId ?? player?.clubMember?.userId ?? null
  if (!player || !userId) return null

  // Egy leg egy játékosnak egyszer: ha már volt, nincs új kártya (a skipDuplicates nem dob hibát, így a tranzakció nem romlik el)
  const created = await tx.checkoutCardAward.createMany({
    data: [
      {
        legId: input.legId,
        userId,
        value: input.score,
        darts: input.darts?.length ? (input.darts as unknown as Prisma.InputJsonArray) : undefined,
        dartsThrown: input.dartsThrown ?? input.darts?.length ?? null,
      },
    ],
    skipDuplicates: true,
  })
  if (created.count === 0) return null

  const card = await tx.checkoutCard.upsert({
    where: { userId_value: { userId, value: input.score } },
    create: { userId, value: input.score, firstLegId: input.legId },
    update: { count: { increment: 1 }, lastAt: new Date() },
    select: { count: true },
  })
  return { userId, playerName: player.name, value: input.score, copies: card.count, isNew: card.count === 1 }
}

/**
 * Visszavonáskor (az `undoVisit` tranzakciójában, a későbbi legek törlése ELŐTT): a megadott számú és az azutáni legek kártyái
 * visszavonódnak: a példányszám csökken (az utolsó példánynál a kártya eltűnik), az `awards` sorok törlődnek,
 * így a leg újbóli lezárásakor a játékos az akkori kiszállóért kap kártyát.
 */
export async function revertCheckoutCards(tx: Tx, matchId: string, fromLegNumber: number): Promise<void> {
  const legs = await tx.leg.findMany({ where: { matchId, number: { gte: fromLegNumber } }, select: { id: true } })
  if (legs.length === 0) return
  const awards = await tx.checkoutCardAward.findMany({ where: { legId: { in: legs.map((l) => l.id) } }, select: { legId: true, userId: true, value: true } })
  for (const a of awards) {
    const dec = await tx.checkoutCard.updateMany({ where: { userId: a.userId, value: a.value, count: { gt: 1 } }, data: { count: { decrement: 1 } } })
    if (dec.count === 0) await tx.checkoutCard.deleteMany({ where: { userId: a.userId, value: a.value } })
  }
  if (awards.length > 0) await tx.checkoutCardAward.deleteMany({ where: { legId: { in: legs.map((l) => l.id) } } })
}