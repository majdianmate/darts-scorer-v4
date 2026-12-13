import { useState } from 'react'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { Dialog } from '#/features/match/components/dialog'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { useWallet } from '#/features/wallet/hooks/use-wallet'
import { formatWolfram } from '#/features/wallet/lib/kinds'
import { cn } from '#/lib/utils'
import { useMatchBets } from '../hooks/use-bets'
import { BetCard } from './bet-card'
import { NewBetBuilder, type BuilderTeam } from './new-bet-builder'

interface Props {
  matchId: string
  teams: BuilderTeam[]
  onClose: () => void
}

/** A meccs fogadásai: a nyitottak (csatlakozás) és új állítás. A résztvevők csak nézik. */
export function MatchBetsDialog({ matchId, teams, onClose }: Props) {
  const { data, isPending, error } = useMatchBets(matchId)
  const { data: wallet } = useWallet()
  const [tab, setTab] = useState<'open' | 'new'>('open')

  const open = data?.bets.filter((b) => b.status === 'OPEN') ?? []
  const closed = data?.bets.filter((b) => b.status !== 'OPEN') ?? []
  const showNew = !!data?.canOpen && tab === 'new'

  return (
    <Dialog title="Bets" onClose={onClose} tone="bg-warning text-[#1F2937]">
      <div className="max-h-[75vh] space-y-4 overflow-y-auto p-5">
        <div className="flex items-start justify-between gap-3">
          <p className="font-bold text-muted-foreground">Back a side or make your own claim.</p>
          <span className="mt-box-sm inline-flex shrink-0 items-center gap-2 bg-muted px-3 py-1.5 font-black">
          <WolframIcon className="size-4" /> <span className="tabular-nums">{wallet ? formatWolfram(wallet.balance) : '–'}</span>
          </span>
        </div>

        {isPending ? (
          <PageSpinner />
        ) : error || !data ? (
          <p className="font-bold text-muted-foreground">{error?.message ?? 'Could not load the bets.'}</p>
        ) : (
          <>
            {data.participant && <p className="font-mono text-xs font-bold uppercase text-muted-foreground">You are part of this match, so you can only watch the bets.</p>}

            {data.canOpen && (
              <div role="tablist" className="grid grid-cols-2 gap-2">
                <button role="tab" aria-selected={tab === 'open'} type="button" onClick={() => setTab('open')} className={cn('mt-box-sm mt-press py-2 font-black uppercase', tab === 'open' ? 'bg-foreground text-background' : 'bg-card')}>
                  Open bets ({open.length})
                </button>
                <button role="tab" aria-selected={tab === 'new'} type="button" onClick={() => setTab('new')} className={cn('mt-box-sm mt-press py-2 font-black uppercase', tab === 'new' ? 'bg-foreground text-background' : 'bg-card')}>
                  New bet
                </button>
              </div>
            )}

            {showNew ? (
              <NewBetBuilder matchId={matchId} teams={teams} existing={data.bets} onDone={() => setTab('open')} />
            ) : (
              <>
                {open.length === 0 && closed.length === 0 && <p className="font-bold text-muted-foreground">No bets on this match yet.</p>}
                {open.map((b) => <BetCard key={b.id} bet={b} />)}
                {closed.map((b) => <BetCard key={b.id} bet={b} />)}
                {!data.canOpen && !data.participant && open.length > 0 && <p className="font-mono text-[10px] font-bold uppercase text-muted-foreground">Betting closes at the first dart.</p>}
              </>
            )}
          </>
        )}
      </div>
    </Dialog>
  )
}