import { z } from 'zod'
import { setting } from './define'

/** Minden játékmódban elérhető beállítások: a módok regisztere innen veszi át. */

export const celebrate = setting({
  label: 'Big score',
  hint: "Show the visit's score full screen, with one confetti per point.",
  group: 'assist',
  edit: 'always',
  schema: z.boolean(),
  default: true,
  control: { kind: 'switch' },
})