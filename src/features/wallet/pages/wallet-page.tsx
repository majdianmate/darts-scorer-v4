import { useState } from 'react'
import { Gift, Swords } from 'lucide-react'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { cn } from '#/lib/utils'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import '#/features/clubs/clubs.css'
import { useClaimDaily } from '../hooks/use-claim-daily'
import { useLedger, useWallet } from '../hooks/use-wallet'
import { KIND_META, formatWolfram, signed } from '../lib/kinds'
import { Link } from '@tanstack/react-router'

const PAGE = 30
const when = (iso: string) => new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

/** A Wolfram-pénztárca: egyenleg, napi jutalom és a teljes mozgás-történet (mikor, miért, mennyi). */
export function WalletPage() {
  const [limit, setLimit] = useState(PAGE)
  const { data, isPending, error } = useWallet()
  const ledger = useLedger(limit)
  const claim = useClaimDaily()

  if (isPending) return <PageSpinner />
  if (error || !data) return <p className="p-8 font-bold text-muted-foreground">{error?.message ?? 'Could not load your wallet.'}</p>

  return (
    <div className="clubs w-full min-w-0 max-w-4xl space-y-8 px-5">
      <header>
        <p className="font-mono text-xs font-black uppercase tracking-widest text-muted-foreground">Wallet</p>
        <h1 className="cl-display text-5xl md:text-6xl" style={{ lineHeight: 1 }}>Wolfram</h1>
      </header>

      <div className="grid gap-6 md:grid-cols-3">
        <section className="mt-box bg-card p-5 md:col-span-2">
          <p className="font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">Balance</p>
          <p className="mt-1 flex items-center gap-3">
            <WolframIcon className="size-10" />
            <span className="cl-display text-7xl tabular-nums" style={{ lineHeight: 1 }}>{formatWolfram(data.balance)}</span>
          </p>
          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs font-black uppercase text-muted-foreground">
            <span>Earned <span className="text-foreground">{formatWolfram(data.earned)}</span></span>
            <span>Spent <span className="text-foreground">{formatWolfram(data.spent)}</span></span>
          </div>
        </section>

        <section className="mt-box flex flex-col justify-between gap-4 bg-warning p-5 text-[#1F2937]">
          <div>
            <p className="font-mono text-[11px] font-black uppercase tracking-wider">Daily reward</p>
            <p className="cl-display text-4xl" style={{ lineHeight: 1 }}>+10</p>
          </div>
          <button
            type="button"
            disabled={data.claimedToday || claim.isPending}
            onClick={() => claim.mutate()}
            className="mt-box-sm mt-press inline-flex items-center justify-center gap-2 bg-white px-4 py-3 font-black uppercase text-[#1F2937] disabled:opacity-60"
          >
            <Gift className="size-5" strokeWidth={3} /> {data.claimedToday ? 'Claimed today' : claim.isPending ? 'Claiming…' : 'Claim'}
          </button>
        </section>
      </div>

      <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="cl-display text-3xl">History</h2>
          <Link to="/bets" className="mt-box-sm mt-press inline-flex items-center gap-2 bg-card px-4 py-2 text-sm font-black uppercase text-foreground no-underline">
            <Swords className="size-4" strokeWidth={3} /> My bets
          </Link>
        </div>

        {ledger.isPending ? (
          <PageSpinner />
        ) : ledger.error ? (
          <p className="font-bold text-muted-foreground">{ledger.error.message}</p>
        ) : ledger.data.entries.length === 0 ? (
          <p className="font-bold text-muted-foreground">No movements yet.</p>
        ) : (
          <>
            <ul className="space-y-3">
              {ledger.data.entries.map((e) => {
                const meta = KIND_META[e.kind]
                return (
                  <li key={e.id} className="mt-box-sm flex flex-wrap items-center gap-3 bg-card px-4 py-3">
                    <span className={cn('border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase text-black', meta.cls)}>{meta.label}</span>
                    <span className="min-w-0 flex-1 truncate font-black">{e.reason}</span>
                    <span className="font-mono text-xs font-bold uppercase text-muted-foreground">{when(e.createdAt)}</span>
                    <span className={cn('rounded-sm border-2 border-black px-2 py-0.5 font-mono text-sm font-black tabular-nums', e.amount > 0 ? 'bg-emerald-400 text-black' : 'bg-red-400 text-black')}>{signed(e.amount)}</span>
                    <span className="w-24 text-right font-mono text-xs font-bold tabular-nums text-muted-foreground">= {formatWolfram(e.balanceAfter)}</span>
                  </li>
                )
              })}
            </ul>
            {ledger.data.hasMore && (
              <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="mt-box-sm mt-press mt-4 bg-card px-5 py-2 text-sm font-black uppercase">
                Load more
              </button>
            )}
          </>
        )}
      </section>
    </div>
  )
}