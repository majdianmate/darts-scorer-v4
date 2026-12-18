import { useState } from 'react'
import type { MouseEvent } from 'react'
import { CountUp } from '#/components/fx/count-up'
import { Link } from '@tanstack/react-router'
import { cn } from '#/lib/utils'
import { useWallet } from '#/features/wallet/hooks/use-wallet'
import { formatWolfram, signed } from '#/features/wallet/lib/kinds'
import { useJoinBet } from '../hooks/use-bet-actions'
import { usePlaceFx } from '../hooks/use-place-fx'
import { netOf  } from '../lib/bet-view'
import type {BetView} from '../lib/bet-view';
import { BET_MIN, maxStake } from '../lib/limits'
import { winnerPayout } from '../lib/odds'
import { ModelChart } from './model-chart'
import { StakePicker } from './stake-picker'

const RESULT = {
  WON: { label: 'Won', cls: 'bg-emerald-400' },
  LOST: { label: 'Lost', cls: 'bg-red-400' },
  REFUNDED: { label: 'Refunded', cls: 'bg-muted' },
  ACTIVE: { label: 'Active', cls: 'bg-warning' },
} as const

const STATUS = {
  OPEN: { label: 'Open', cls: 'bg-primary text-primary-foreground' },
  SETTLED: { label: 'Settled', cls: 'bg-muted text-foreground' },
  REFUNDED: { label: 'Refunded', cls: 'bg-muted text-foreground' },
} as const

const x = (n: number) => `×${n.toFixed(2)}`

/** Egy fogadás: az állítás, a TRUE / FALSE oldal a poton, a saját tét és (ha lehet) a csatlakozás. */
export function BetCard({ bet, linkToMatch = false }: { bet: BetView; linkToMatch?: boolean }) {
  const { data: wallet } = useWallet()
  const join = useJoinBet()
  const place = usePlaceFx()
  const [stake, setStake] = useState(BET_MIN)
  const balance = wallet?.balance ?? 0
  const trueShare = bet.pot === 0 ? 50 : Math.round((bet.agree.stake / bet.pot) * 100)
  const canAfford = maxStake(balance) >= BET_MIN
  const amount = Math.min(Math.max(stake, BET_MIN), Math.max(maxStake(balance), BET_MIN))

  const send = (side: 'AGREE' | 'AGAINST', e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    join.mutate({ betId: bet.id, side, stake: amount }, { onSuccess: () => place.fire(rect, amount) })
  }
  const mySide = bet.my ? (bet.my.side === 'AGREE' ? bet.agree : bet.against) : null

  return (
    <article className="mt-box relative bg-card p-4">
      {place.fx}
      <header className="flex items-start justify-between gap-3">
        <h3 className="cl-display text-2xl uppercase" style={{ lineHeight: 1.05 }}>
          {linkToMatch && bet.matchId ? (
            <Link to="/match/$matchId" params={{ matchId: bet.matchId }} className="text-foreground no-underline">{bet.claim}</Link>
          ) : (
            bet.claim
          )}
        </h3>
        <span className={cn('shrink-0 border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase', STATUS[bet.status].cls)}>{STATUS[bet.status].label}</span>
      </header>
      {(bet.clubName || linkToMatch) && (
        <p className="mt-1 font-mono text-[11px] font-bold uppercase text-muted-foreground">
          {bet.clubName ? `${bet.clubName} · ` : ''}{bet.matchLabel}
        </p>
      )}

      {bet.model && (
        <div className="mt-3">
          <ModelChart model={bet.model} compact className="h-14 w-full text-foreground" />
          <p className="font-mono text-[11px] font-black uppercase text-muted-foreground">{Math.round(bet.model.p * 100)}% chance · Yes ×{bet.multiplierAgree.toFixed(2)} · No ×{bet.multiplierAgainst.toFixed(2)}</p>
        </div>
      )}

      {/* A pot két oldala: TRUE (bal, zöldeskék) / FALSE (jobb, borostyán) */}
      <div className="mt-4 flex h-9 overflow-hidden rounded-sm border-2 border-black">
        <div className="flex items-center bg-primary px-3 font-mono text-sm font-black text-primary-foreground transition-[width] duration-700 ease-out" style={{ width: `${trueShare}%`, minWidth: bet.agree.stake > 0 ? '2.5rem' : 0 }}>
          {bet.agree.stake > 0 ? formatWolfram(bet.agree.stake) : ''}
        </div>
        <div className="flex flex-1 items-center justify-end bg-warning px-3 font-mono text-sm font-black text-[#1F2937]">{bet.against.stake > 0 ? formatWolfram(bet.against.stake) : ''}</div>
      </div>
      <div className="mt-2 flex items-center justify-between font-mono text-xs font-black uppercase">
        <span className={cn(bet.winningSide === 'AGREE' && 'underline decoration-2')}>
          Yes <span className="ml-1 rounded-sm bg-muted px-1.5 py-0.5">{x(bet.multiplierAgree)}</span> <span className="text-muted-foreground">· {bet.agree.count}</span>
        </span>
        <span className={cn(bet.winningSide === 'AGAINST' && 'underline decoration-2')}>
          <span className="text-muted-foreground">{bet.against.count} ·</span> <span className="mr-1 rounded-sm bg-muted px-1.5 py-0.5">{x(bet.multiplierAgainst)}</span> No
        </span>
      </div>

      {bet.my && mySide && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-sm border-2 border-black bg-muted px-3 py-2 text-sm font-black">
          <span className="flex items-center gap-2">
            <span className={cn('border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase text-black', RESULT[bet.my.status].cls)}>{RESULT[bet.my.status].label}</span>
            You backed {bet.my.side === 'AGREE' ? 'YES' : 'NO'}: {formatWolfram(bet.my.stake)}
          </span>
          {bet.my.status === 'ACTIVE' ? (
            <span>pays <CountUp duration={0.6} format={formatWolfram} value={winnerPayout(bet.my.stake, bet.my.side === 'AGREE' ? bet.multiplierAgree : bet.multiplierAgainst, mySide.stake, (bet.my.side === 'AGREE' ? bet.against : bet.agree).stake)} /></span>
          ) : (
            <span className="font-mono tabular-nums">{signed(netOf(bet.my))}</span>
          )}
        </div>
      )}

      {bet.canJoin && (
        <div className="mt-4 space-y-3">
          {canAfford ? (
            <>
              <StakePicker value={stake} onChange={setStake} balance={balance} />
              <div className="grid grid-cols-2 gap-3">
                <button type="button" disabled={join.isPending} onClick={(e) => send('AGREE', e)} className="mt-box-sm mt-press flex flex-col items-center bg-primary px-3 py-2.5 font-black uppercase text-primary-foreground disabled:opacity-60">
                  Back Yes
                  <span className="font-mono text-[11px] font-bold normal-case">pays {formatWolfram(winnerPayout(amount, bet.multiplierAgree, bet.agree.stake + amount, bet.against.stake))}</span>
                </button>
                <button type="button" disabled={join.isPending} onClick={(e) => send('AGAINST', e)} className="mt-box-sm mt-press flex flex-col items-center bg-warning px-3 py-2.5 font-black uppercase text-[#1F2937] disabled:opacity-60">
                  Back No
                  <span className="font-mono text-[11px] font-bold normal-case">pays {formatWolfram(winnerPayout(amount, bet.multiplierAgainst, bet.against.stake + amount, bet.agree.stake))}</span>
                </button>
              </div>
            </>
          ) : (
            <p className="font-mono text-xs font-bold uppercase text-muted-foreground">Not enough Wolfram to join (min stake {BET_MIN}, max half of your balance).</p>
          )}
        </div>
      )}

      <p className="mt-3 font-mono text-[11px] font-bold uppercase text-muted-foreground">by {bet.openedBy.name} · pot <CountUp value={bet.pot} format={formatWolfram} duration={0.6} /></p>
    </article>
  )
}