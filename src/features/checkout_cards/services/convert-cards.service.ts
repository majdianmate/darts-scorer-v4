import { createServerFn } from '@tanstack/react-start'
import { z } from 'zod'
import { prisma } from '#/db'
import { authed } from '#/features/clubs/server/authed'
import { CardError } from '../errors/card-error'
import { MAX_CHECKOUT, MIN_CHECKOUT } from '../lib/checkout-cards'
import { convertSpareCards, type ConvertResult } from '../server/convert-cards'

export const convertCardsSchema = z.object({
  /** Melyik kártya feleslegét váltsa; hiányzik = az összesét. */
  value: z.number().int().min(MIN_CHECKOUT).max(MAX_CHECKOUT).optional(),
})

/** CONVERT CARDS: a felesleges példányok Wolframra váltása (egy tranzakció: a példányszám csökken ÉS a Wolfram jóváíródik). */
export const convertCards = createServerFn({ method: 'POST' })
  .middleware([authed])
  .validator(convertCardsSchema)
  .handler(async ({ data, context: { me } }): Promise<ConvertResult> => {
    try {
      return await prisma.$transaction((tx) => convertSpareCards(tx, me, data.value))
    } catch (e) {
      if (CardError.is(e)) throw e
      throw CardError.from(e)
    }
  })