import { useState } from 'react'
import type { MouseEvent } from 'react'
import { CountUp } from '#/components/fx/count-up'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { useWallet } from '#/features/wallet/hooks/use-wallet'
import { formatWolfram } from '#/features/wallet/lib/kinds'
import { useJoinBet } from '../hooks/use-bet-actions'
import { usePlaceFx } from '../hooks/use-place-fx'
import type { BetView } from '../lib/bet-view'
import { BET_MIN, maxStake } from '../lib/limits'
import { winnerPayout } from '../lib/odds'
import { HatchTile } from './hatch-tile'
import type { SlipSide } from './market-row'
import { StakePicker } from './stake-picker'

interface Props {
  bet: BetView | null
  side: SlipSide
  onSide: (s: SlipSide) => void
}

/** A fogadási szelvény: a kiválasztott piac, az oldal, a tét és a kifizetés; a "Place bet" csatlakozik a fogadáshoz. */
export function BetSlip({ bet, side, onSide }: Props) {
  const { data: wallet } = useWallet()
  const join = useJoinBet()
  const place = usePlaceFx()
  const [stake, setStake] = useState(BET_MIN)
  const balance = wallet?.balance ?? 0
  const amount = Math.min(Math.max(stake, BET_MIN), Math.max(maxStake(balance), BET_MIN))

  return (
    <section className="mt-box relative bg-card p-4">
      {place.fx}
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-black uppercase">Bet slip</h3>
        <span className="mt-box-sm inline-flex items-center gap-1.5 bg-[#3a2f14] px-2.5 py-1 font-mono text-sm font-black">
          <WolframIcon className="size-4" /> {wallet ? formatWolfram(wallet.balance) : '–'} W
        </span>
      </div>
      {!bet ? (
        <p className="mt-3 text-sm font-bold text-muted-foreground">Pick Yes or No on a market to start.</p>
      ) : (
        <div className="mt-3 space-y-3">
          <p className="text-xl font-black uppercase leading-tight">{bet.claim}</p>
          {bet.my ? (
            <p className="text-sm font-bold">You are in this bet: {bet.my.side === 'AGREE' ? 'Yes' : 'No'}, {formatWolfram(bet.my.stake)} W.</p>
          ) : !bet.canJoin ? (
            <p className="text-sm font-bold text-muted-foreground">You can’t join this bet right now.</p>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <HatchTile label="Yes" on={side === 'AGREE'} onClick={() => onSide('AGREE')}>×{bet.multiplierAgree.toFixed(2)}</HatchTile>
                <HatchTile label="No" on={side === 'AGAINST'} tone="warning" onClick={() => onSide('AGAINST')}>×{bet.multiplierAgainst.toFixed(2)}</HatchTile>
              </div>
              {maxStake(balance) < BET_MIN ? (
                <p className="font-mono text-xs font-bold uppercase text-muted-foreground">Not enough Wolfram (min stake {BET_MIN}, max half of your balance).</p>
              ) : (
                <>
                  <StakePicker value={stake} onChange={setStake} balance={balance} />
                  <p className="flex items-center justify-between font-black">
                    <span className="font-mono text-xs uppercase text-muted-foreground">Payout if it wins</span>
                    <span className="inline-flex items-center gap-1 font-mono">
                      <WolframIcon className="size-4" />
                      <CountUp
                        duration={0.35}
                        format={formatWolfram}
                        value={
                          side === 'AGREE'
                            ? winnerPayout(amount, bet.multiplierAgree, bet.agree.stake + amount, bet.against.stake)
                            : winnerPayout(amount, bet.multiplierAgainst, bet.against.stake + amount, bet.agree.stake)
                        }
                      />{' '}
                      W
                    </span>
                  </p>
                  <button type="button" disabled={join.isPending} onClick={(e: MouseEvent<HTMLButtonElement>) => {
                      const rect = e.currentTarget.getBoundingClientRect()
                      join.mutate({ betId: bet.id, side, stake: amount }, { onSuccess: () => place.fire(rect, amount) })
                    }} className="mt-box-sm mt-press w-full bg-warning px-5 py-3 text-lg font-black uppercase text-[#1F2937] disabled:opacity-60">
                    {join.isPending ? 'Placing…' : 'Place bet'}
                  </button>
                </>
              )}
            </>
          )}
        </div>
      )}
    </section>
  )
}
