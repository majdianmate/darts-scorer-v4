import { useEffect, useRef, useState } from 'react'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { Dialog } from '#/features/match/components/dialog'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { useWallet } from '#/features/wallet/hooks/use-wallet'
import { formatWolfram } from '#/features/wallet/lib/kinds'
import { cn } from '#/lib/utils'
import { useMatchBets } from '../hooks/use-bets'
import { BET_WINDOW_MS } from '../lib/window'
import { BetCard } from './bet-card'
import { NewBetBuilder, type BuilderTeam } from './new-bet-builder'

/** m:ss alakban. */
const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor((ms % 60_000) / 1000)).padStart(2, '0')}`

/** A fogadás hátralévő ideje: visszaszámol, a végén újratölti az adatot (hogy az új fogadás gombja eltűnjön). */
function Countdown({ ms, onEnd }: { ms: number; onEnd: () => void }) {
  const [left, setLeft] = useState(ms)
  // Az onEnd külön tárolva: ha változik, a számláló nem indul újra
  const endRef = useRef(onEnd)
  useEffect(() => {
    endRef.current = onEnd
  })
  useEffect(() => {
    // A szervertől kapott hátralévő időből számolunk, így a gép órája nem számít
    const end = Date.now() + ms
    const tick = () => {
      const l = Math.max(0, end - Date.now())
      setLeft(l)
      if (l === 0) {
        clearInterval(id)
        endRef.current()
      }
    }
    const id = setInterval(tick, 250)
    tick()
    return () => clearInterval(id)
  }, [ms])
  const urgent = left < 10_000
  return (
    <p role="timer" aria-live="off" className={cn('mt-box-sm flex items-center justify-between gap-3 px-3 py-2 font-mono text-xs font-black uppercase', urgent ? 'animate-pulse bg-foreground text-background' : 'bg-muted')}>
      <span>Betting closes in</span>
      <span className="text-base tabular-nums">{clock(left)}</span>
    </p>
  )
}

interface Props {
  matchId: string
  teams: BuilderTeam[]
  onClose: () => void
}

/** A meccs fogadásai: a nyitottak (csatlakozás) és új állítás. A résztvevők csak nézik. */
export function MatchBetsDialog({ matchId, teams, onClose }: Props) {
  const { data, isPending, error, refetch } = useMatchBets(matchId)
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

            {data.closesInMs !== null && data.closesInMs > 0 && <Countdown ms={data.closesInMs} onEnd={() => void refetch()} />}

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
                {!data.canOpen && !data.participant && open.length > 0 && <p className="font-mono text-[10px] font-bold uppercase text-muted-foreground">Betting closes {Math.round(BET_WINDOW_MS / 1000)} seconds after the first dart.</p>}
              </>
            )}
          </>
        )}
      </div>
    </Dialog>
  )
}