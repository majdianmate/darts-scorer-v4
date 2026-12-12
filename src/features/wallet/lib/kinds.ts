export type CurrencyKindName = 'SIGNUP' | 'DAILY' | 'MATCH_REWARD' | 'BET_STAKE' | 'BET_PAYOUT' | 'BET_REFUND' | 'SPEND' | 'ADJUST'

/** A főkönyv-típusok címkéi és színei (egy helyen, a UI innen olvas). */
export const KIND_META: Record<CurrencyKindName, { label: string; cls: string }> = {
  SIGNUP: { label: 'Welcome', cls: 'bg-sky-300' },
  DAILY: { label: 'Daily', cls: 'bg-warning' },
  MATCH_REWARD: { label: 'Match', cls: 'bg-emerald-400' },
  BET_STAKE: { label: 'Bet stake', cls: 'bg-orange-300' },
  BET_PAYOUT: { label: 'Bet win', cls: 'bg-emerald-400' },
  BET_REFUND: { label: 'Refund', cls: 'bg-muted' },
  SPEND: { label: 'Spent', cls: 'bg-pink-300' },
  ADJUST: { label: 'Adjustment', cls: 'bg-muted' },
}

export const formatWolfram = (n: number) => n.toLocaleString('en-US')
export const signed = (n: number) => `${n > 0 ? '+' : ''}${n.toLocaleString('en-US')}`