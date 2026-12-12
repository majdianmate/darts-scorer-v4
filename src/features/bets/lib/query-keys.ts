export const betKeys = {
    all: ['bets'] as const,
    /** A nyitott fogadások, amikre csatlakozhatok. */
    open: ['bets', 'open'] as const,
    /** A saját fogadásaim (aktív + korábbi). */
    mine: ['bets', 'mine'] as const,
    match: (matchId: string) => ['bets', 'match', matchId] as const,
  }