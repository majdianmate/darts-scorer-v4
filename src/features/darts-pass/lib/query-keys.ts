import type { PassId } from './passes'

export const passKeys = {
  all: ['darts-pass'] as const,
  state: (passId: PassId) => ['darts-pass', 'state', passId] as const,
}