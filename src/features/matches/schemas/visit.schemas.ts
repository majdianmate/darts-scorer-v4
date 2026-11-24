import { z } from 'zod'
import { id } from '#/features/clubs/schemas/club.schemas'

const mult = z.enum(['S', 'D', 'T'])

const dart = z.object({
  value: z.number().int().min(0).max(25),
  mult,
  aimValue: z.number().int().min(0).max(25).nullable(),
  aimMult: mult.nullable(),
})

export const submitVisitSchema = z.object({
  matchId: id,
  /** A kliens által látott körök száma: ha közben változott a meccs, a mentés elutasítódik. */
  turnCount: z.number().int().min(0),
  /** NORMAL: a kör pontja · REMAINING: a megadott érték a maradék · FORCE: ellenőrzés nélkül. */
  mode: z.enum(['NORMAL', 'REMAINING', 'FORCE']),
  value: z.number().int().min(0).max(9999),
  /** Nyilankénti módban a három nyíl (ilyenkor a pont ezekből számolódik). */
  darts: z.array(dart).length(3).nullable(),
})

export type SubmitVisitInput = z.input<typeof submitVisitSchema>

/** Az utolsó kör visszavonása: a kliens az utolsó kör azonosítóját küldi, így csak az vonható vissza, amit lát. */
export const undoVisitSchema = z.object({ matchId: id, turnId: id })

export type UndoVisitInput = z.input<typeof undoVisitSchema>