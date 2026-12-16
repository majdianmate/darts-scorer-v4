export const SCORE_ENTRIES = ['TOTAL', 'DARTS', 'DARTS_TARGETS', 'BOARD'] as const
export type ScoreEntryMode = (typeof SCORE_ENTRIES)[number]

export const SCORE_ENTRY_INFO: Record<ScoreEntryMode, { label: string; sub: string }> = {
  TOTAL: { label: 'Total', sub: 'ONE NUMBER PER VISIT' },
  DARTS: { label: 'Dart by dart', sub: 'THREE DARTS, THREE VALUES' },
  DARTS_TARGETS: { label: 'Dart + target', sub: 'VALUE AND WHERE IT LANDED' },
  BOARD: { label: 'Board', sub: 'TAP THE BOARD, MISSES TOO' },
}

/** Rövid felirat a gyors (ideiglenes) módváltóhoz. */
export const SCORE_ENTRY_SHORT: Record<ScoreEntryMode, string> = {
  TOTAL: 'Total',
  DARTS: 'Darts',
  DARTS_TARGETS: 'Aimed',
  BOARD: 'Board',
}