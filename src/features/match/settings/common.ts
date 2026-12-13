import { z } from 'zod'
import { setting } from './define'

/** Minden játékmódban elérhető beállítások: a módok regisztere innen veszi át. */

export const celebrate = setting({
  label: 'Big score',
  hint: "Show each visit's score full screen for everyone watching, with the thrower's equipped score display (confetti by default).",
  group: 'assist',
  edit: 'always',
  schema: z.boolean(),
  default: true,
  control: { kind: 'switch' },
})