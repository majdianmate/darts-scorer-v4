import { useState } from 'react'
import { Gift, Swords } from 'lucide-react'
import { motion } from 'motion/react'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import '#/features/clubs/clubs.css'
import { useClaimDaily } from '../hooks/use-claim-daily'
import { useLedger, useWallet } from '../hooks/use-wallet'
import { BalanceCard } from '../components/balance-card'
import { LedgerList } from '../components/ledger-list'
import { WeekChart } from '../components/week-chart'
import { Link } from '@tanstack/react-router'

const PAGE = 30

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
        <BalanceCard balance={data.balance} earned={data.earned} spent={data.spent} />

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
            <motion.span className="inline-flex" animate={data.claimedToday || claim.isPending ? { rotate: 0 } : { rotate: [0, -14, 14, -10, 10, 0], y: [0, -3, 0] }} transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 2.2 }}><Gift className="size-5" strokeWidth={3} /></motion.span> {data.claimedToday ? 'Claimed today' : claim.isPending ? 'Claiming…' : 'Claim'}
          </button>
        </section>
      </div>

      {!ledger.isPending && !ledger.error && <WeekChart entries={ledger.data.entries} />}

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
            <LedgerList entries={ledger.data.entries} />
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