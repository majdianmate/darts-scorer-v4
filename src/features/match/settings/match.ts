import { z } from 'zod'
import { defineSettings, setting } from './define'
import { GAME_MODE_KEYS, GAME_MODES, isGameMode, isModeAvailable, type GameMode } from './game-modes'

/** A játékmód választása. A nem játszható módok (még nincs szabálymotorjuk) látszanak, de nem választhatók. */
export const MODE = defineSettings({
  mode: setting({
    label: 'Mode',
    group: 'mode',
    edit: 'never',
    schema: z.custom<GameMode>(isGameMode),
    default: 'X01',
    control: {
      kind: 'segmented',
      options: GAME_MODE_KEYS.map((m) => ({ value: m, label: GAME_MODES[m].label, soon: !isModeAvailable(m) })),
    },
  }),
})

/**
 * A meccs szerkezete: a `matches.settings` JSON kulcsai (a `createMatchSchema` mezői is).
 * A játékmód szabályai nem ide, hanem a mód regiszterébe (`settings/<mód>.ts`) tartoznak.
 */
export const MATCH = defineSettings(
  {
    format: setting({
      label: 'Format',
      group: 'match',
      edit: 'always',
      schema: z.enum(['FIRST_TO', 'BEST_OF']),
      default: 'FIRST_TO',
      control: { kind: 'segmented', options: [{ value: 'FIRST_TO', label: 'First to' }, { value: 'BEST_OF', label: 'Best of' }] },
    }),
    legs: setting({
      label: 'Legs',
      hint: 'In each set, when sets are on.',
      group: 'match',
      edit: 'always',
      schema: z.number().int().min(1).max(21),
      default: 3,
      // "best of" csak páratlan lehet: kettesével lép
      control: ({ values }) => ({ kind: 'stepper', min: 1, max: 21, step: values.format === 'BEST_OF' ? 2 : 1 }),
    }),
    setsToWin: setting({
      label: 'Sets',
      group: 'match',
      edit: 'always',
      schema: z.number().int().min(1).max(11).nullable(),
      default: null,
      control: { kind: 'optionalStepper', min: 1, max: 11, initial: 3, prefix: 'First to', unit: 'Sets' },
    }),
    starter: setting({
      label: 'Starter',
      group: 'match',
      edit: 'never',
      schema: z.enum(['RANDOM', 'BULL_OFF', 'PICK']),
      default: 'RANDOM',
      control: {
        kind: 'segmented',
        options: [{ value: 'RANDOM', label: 'Random' }, { value: 'BULL_OFF', label: 'Bull-off' }, { value: 'PICK', label: 'Pick' }],
      },
    }),
    startingTeam: setting({
      label: 'Starting team',
      group: 'match',
      edit: 'never',
      schema: z.number().int().min(0).max(3),
      default: 0,
      visible: (v) => v.starter === 'PICK',
      control: ({ teamNames }) => ({
        kind: 'segmented',
        small: true,
        options: teamNames.map((n, i) => ({ value: i, label: n.trim() || `Team ${i + 1}` })),
      }),
    }),
  },
  {
    normalize: (v) => (v.format === 'BEST_OF' && v.legs % 2 === 0 ? { ...v, legs: Math.min(21, v.legs + 1) } : v),
  },
)