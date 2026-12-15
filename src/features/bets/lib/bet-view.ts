import type { BetModel } from './bet-model'
import type { Metric, Op, SubjectKind } from './claim'

export type BetStatusName = 'OPEN' | 'SETTLED' | 'REFUNDED'
/** AGREE = TRUE (az állítás igaz lesz), AGAINST = FALSE (nem lesz igaz). */
export type BetSideName = 'AGREE' | 'AGAINST'
export type BetEntryStatusName = 'ACTIVE' | 'WON' | 'LOST' | 'REFUNDED'

export interface SideTotals {
  stake: number
  count: number
}

export interface MyEntry {
  side: BetSideName
  stake: number
  status: BetEntryStatusName
  payout: number | null
}

/** Egy fogadás, ahogy a felület látja. */
export interface BetView {
  id: string
  matchId: string | null
  /** Az állítás szövege, pl. "Máté's average ≥ 60". */
  claim: string
  subjectKind: SubjectKind
  teamId: string | null
  playerId: string | null
  metric: Metric
  op: Op | null
  line: number | null
  matchLabel: string
  /** Az alany neve (játékos / csapat / "Match"). */
  subjectName: string
  /** A nyitáskor rögzített modell-pillanatkép (görbe, 90%-os sáv); a régi fogadásoknál null. */
  model: BetModel | null
  clubName: string | null
  status: BetStatusName
  winningSide: BetSideName | null
  createdAt: string
  settledAt: string | null
  openedBy: { id: string; name: string }
  agree: SideTotals
  against: SideTotals
  /** A két oldal szorzója (a nyitáskor rögzül): a tét ennyiszerese jár, ha az oldal nyer. */
  multiplierAgree: number
  multiplierAgainst: number
  pot: number
  my: MyEntry | null
  /** Csatlakozhat-e most (nyitott, nem résztvevő, még nem csatlakozott). */
  canJoin: boolean
}

/** A felhasználó pénzmozgása egy fogadáson: aktívnál az escrow, lezártnál a nettó (kifizetés − tét). */
export function netOf(my: MyEntry): number {
  if (my.status === 'ACTIVE') return -my.stake
  if (my.status === 'REFUNDED') return 0
  return (my.payout ?? 0) - my.stake
}