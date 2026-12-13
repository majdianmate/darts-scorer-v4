import { useState } from 'react'
import { Link } from '@tanstack/react-router'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { cn } from '#/lib/utils'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import '#/features/clubs/clubs.css'
import { formatWolfram, signed } from '#/features/wallet/lib/kinds'
import { BetCard } from '../components/bet-card'
import { useMyBets, useOpenBets } from '../hooks/use-bets'
import { netOf, type BetView } from '../lib/bet-view'

type Tab = 'open' | 'active' | 'history'

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

const RESULT = {
  WON: { label: 'Won', cls: 'bg-emerald-400' },
  LOST: { label: 'Lost', cls: 'bg-red-400' },
  REFUNDED: { label: 'Refunded', cls: 'bg-muted' },
  ACTIVE: { label: 'Active', cls: 'bg-warning' },
} as const

function Empty({ children }: { children: string }) {
  return <p className="font-bold text-muted-foreground">{children}</p>
}

/** A korábbi fogadások sora: klub, fogadás, tét, eredmény és a Wolfram-mozgás. */
function HistoryRow({ bet }: { bet: BetView }) {
  const my = bet.my
  if (!my) return null
  const net = netOf(my)
  return (
    <li className="mt-box-sm flex flex-wrap items-center gap-3 bg-card px-4 py-3">
      <span className={cn('border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase text-black', RESULT[my.status].cls)}>{RESULT[my.status].label}</span>
      {bet.clubName && <span className="border-2 border-black bg-muted px-2 py-0.5 text-[10px] font-black uppercase">{bet.clubName}</span>}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-black">
        {bet.claim} · you backed {my.side === 'AGREE' ? 'TRUE' : 'FALSE'}
        </span>
        <span className="block truncate font-mono text-[11px] font-bold uppercase text-muted-foreground">{bet.matchLabel}</span>
      </span>
      <span className="font-mono text-xs font-bold uppercase text-muted-foreground">{when(bet.settledAt ?? bet.createdAt)}</span>
      <span className="font-mono text-xs font-black tabular-nums">stake {formatWolfram(my.stake)}</span>
      <span className={cn('rounded-sm border-2 border-black px-2 py-0.5 font-mono text-sm font-black tabular-nums flex gap-2 justify-center items-center', net > 0 ? 'bg-emerald-400 text-black' : net < 0 ? 'bg-red-400 text-black' : 'bg-muted')}>{signed(net)} <WolframIcon className="size-4" /></span>
    </li>
  )
}

/** /bets: a nyitott fogadások (csatlakozhatok), az aktív és a korábbi fogadásaim. */
export function BetsPage() {
  const [tab, setTab] = useState<Tab>('open')
  const open = useOpenBets()
  const mine = useMyBets()

  const active = (mine.data ?? []).filter((b) => b.status === 'OPEN')
  const history = (mine.data ?? []).filter((b) => b.status !== 'OPEN')
  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'open', label: 'Open', count: open.data?.length ?? 0 },
    { id: 'active', label: 'My active', count: active.length },
    { id: 'history', label: 'History', count: history.length },
  ]

  return (
    <div className="clubs w-full min-w-0 max-w-4xl space-y-8 px-5">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs font-black uppercase tracking-widest text-muted-foreground">Bets</p>
          <h1 className="cl-display text-5xl md:text-6xl" style={{ lineHeight: 1 }}>Place your bets</h1>
        </div>
        <Link to="/wallet" className="mt-box-sm mt-press inline-flex items-center gap-2 bg-card px-4 py-3 text-sm font-black uppercase text-foreground no-underline">
        <WolframIcon className="size-4" /> Wallet
        </Link>
      </header>

      <div role="tablist" className="flex flex-wrap gap-3">
        {tabs.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} type="button" onClick={() => setTab(t.id)} className={cn('mt-box-sm mt-press px-4 py-2 font-black uppercase', tab === t.id ? 'bg-warning text-[#1F2937]' : 'bg-card')}>
            {t.label} <span className="font-mono text-xs">({t.count})</span>
          </button>
        ))}
      </div>

      {tab === 'open' &&
        (open.isPending ? (
          <PageSpinner />
        ) : open.error ? (
          <Empty>{open.error.message}</Empty>
        ) : open.data.length === 0 ? (
          <Empty>No open bets right now. Open one from a live match of your club or a friend.</Empty>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">{open.data.map((b) => <BetCard key={b.id} bet={b} linkToMatch />)}</div>
        ))}

      {tab === 'active' &&
        (mine.isPending ? (
          <PageSpinner />
        ) : mine.error ? (
          <Empty>{mine.error.message}</Empty>
        ) : active.length === 0 ? (
          <Empty>You have no active bets.</Empty>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">{active.map((b) => <BetCard key={b.id} bet={b} linkToMatch />)}</div>
        ))}

      {tab === 'history' &&
        (mine.isPending ? (
          <PageSpinner />
        ) : mine.error ? (
          <Empty>{mine.error.message}</Empty>
        ) : history.length === 0 ? (
          <Empty>No finished bets yet.</Empty>
        ) : (
          <ul className="space-y-3">{history.map((b) => <HistoryRow key={b.id} bet={b} />)}</ul>
        ))}
    </div>
  )
}