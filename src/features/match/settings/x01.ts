import { z } from 'zod'
import { celebrate } from './common'
import { defineSettings, setting } from './define'

const SCORES = [301, 501, 701, 1001] as const

/** X01 (301 / 501 / ...): a klasszikus lefelé számolós darts. */
export const X01 = defineSettings({
  startingScore: setting({
    label: 'Game',
    group: 'rules',
    edit: 'beforeStart',
    schema: z.literal(SCORES),
    default: 501,
    control: { kind: 'segmented', options: SCORES.map((n) => ({ value: n, label: String(n) })) },
  }),
  inMode: setting({
    label: 'Start',
    group: 'rules',
    edit: 'beforeStart',
    schema: z.enum(['STRAIGHT', 'DOUBLE']),
    default: 'STRAIGHT',
    control: { kind: 'segmented', options: [{ value: 'STRAIGHT', label: 'Straight in' }, { value: 'DOUBLE', label: 'Double in' }] },
  }),
  outMode: setting({
    label: 'Finish',
    group: 'rules',
    edit: 'always',
    schema: z.enum(['DOUBLE', 'STRAIGHT', 'MASTER']),
    default: 'DOUBLE',
    control: {
      kind: 'segmented',
      options: [{ value: 'DOUBLE', label: 'Double out' }, { value: 'STRAIGHT', label: 'Straight' }, { value: 'MASTER', label: 'Master out' }],
    },
  }),
  askCheckout: setting({
    label: 'Checkout darts',
    hint: 'On a checkout, ask how many darts you threw and how many at the finish (total entry).',
    group: 'assist',
    edit: 'always',
    schema: z.boolean(),
    default: true,
    control: { kind: 'switch' },
  }),
  celebrate,
})