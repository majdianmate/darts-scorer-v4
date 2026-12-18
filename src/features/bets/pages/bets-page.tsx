import { useState } from 'react'
import { AnimatePresence } from 'motion/react'
import { CountUp } from '#/components/fx/count-up'
import { StaggerItem } from '#/components/fx/stagger-item'
import { Link } from '@tanstack/react-router'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { cn } from '#/lib/utils'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import '#/features/clubs/clubs.css'
import { formatWolfram, signed } from '#/features/wallet/lib/kinds'
import { BetCard } from '../components/bet-card'
import { ModelChart } from '../components/model-chart'
import { useMyBets, useOpenBets } from '../hooks/use-bets'
import { useSettleWatcher } from '../hooks/use-settle-watcher'
import { netOf  } from '../lib/bet-view'
import type {BetView} from '../lib/bet-view';

type Tab = 'open' | 'active' | 'history'

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

const RESULT = {
  WON: { label: 'Won', cls: 'bg-emerald-400' },
  LOST: { label: 'Lost', cls: 'bg-red-400' },
  REFUNDED: { label: 'Refunded', cls: 'bg-muted' },
  ACTIVE: { label: 'Active', cls: 'bg-warning' },
} as const

type Filter = 'all' | 'WON' | 'LOST' | 'REFUNDED'
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'WON', label: 'Won' },
  { id: 'LOST', label: 'Lost' },
  { id: 'REFUNDED', label: 'Refunded' },
]

function Stat({ label, value, tone, icon, plus }: { label: string; value: number; tone?: string; icon?: boolean; plus?: boolean }) {
  return (
    <div>
      <p className="font-mono text-xs font-black uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={cn('mt-1 inline-flex items-center gap-2 text-3xl font-black tabular-nums', tone)}>{icon && <WolframIcon className="size-5" />} <CountUp value={value} format={plus ? signed : formatWolfram} duration={1} /> W</p>
    </div>
  )
}

function Empty({ children }: { children: string }) {
  return <p className="font-bold text-muted-foreground">{children}</p>
}

/** A korábbi fogadások sora: állítás, tipp, szorzó, tét és kifizetés, mini grafikon az eséllyel és a nettó Wolfram-mozgás. */
function HistoryRow({ bet }: { bet: BetView }) {
  const my = bet.my
  if (!my) return null
  const net = netOf(my)
  const mult = my.side === 'AGREE' ? bet.multiplierAgree : bet.multiplierAgainst
  return (
    <div className="mt-box bg-card p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h3 className="min-w-0 flex-1 basis-64 text-2xl font-black uppercase leading-tight">{bet.claim}</h3>
        <span className={cn('border-2 border-black px-2.5 py-0.5 text-xs font-black uppercase text-white', my.status === 'WON' ? 'bg-emerald-600' : my.status === 'LOST' ? 'bg-red-600' : 'bg-muted text-foreground')}>{RESULT[my.status].label}</span>
      </div>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
        <div className="min-w-0 flex-1 basis-72">
          <p className="truncate font-bold text-muted-foreground">{bet.clubName ? `${bet.clubName} · ` : ''}{bet.matchLabel} · {when(bet.settledAt ?? bet.createdAt)}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 font-black">
            <span className="border-2 border-black bg-[#2DD4BF] px-2.5 py-1 font-mono text-xs uppercase text-black">Pick: {my.side === 'AGREE' ? 'Yes' : 'No'}</span>
            <span className="font-mono">×{mult.toFixed(2)}</span>
            <span className="inline-flex items-center gap-1.5">Stake <WolframIcon className="size-4" /> <span className="font-mono">{formatWolfram(my.stake)} W</span></span>
            <span className="inline-flex items-center gap-1.5">Returned <WolframIcon className="size-4" /> <span className="font-mono">{formatWolfram(my.payout ?? 0)} W</span></span>
          </p>
        </div>
        <div className="flex items-center gap-4">
          {bet.model && (
            <>
              <div className="mt-box-sm hidden w-32 overflow-hidden bg-background sm:block"><ModelChart model={bet.model} compact showRef={false} className="block h-14 w-full text-foreground" /></div>
              <p className="hidden font-black leading-tight sm:block"><span className="block text-lg">{Math.round(bet.model.p * 100)}%</span><span className="text-sm text-muted-foreground">chance</span></p>
            </>
          )}
          <span className={cn('inline-flex items-center gap-1.5 font-mono text-2xl font-black tabular-nums', net > 0 ? 'text-emerald-500' : net < 0 ? 'text-red-500' : 'text-muted-foreground')}>
            <WolframIcon className="size-5" /> {signed(net)} W
          </span>
        </div>
      </div>
    </div>
  )
}

/** /bets: a nyitott fogadások (csatlakozhatok), az aktív és a korábbi fogadásaim. */
export function BetsPage() {
  const [tab, setTab] = useState<Tab>('open')
  const [filter, setFilter] = useState<Filter>('all')
  const open = useOpenBets()
  const mine = useMyBets()
  const settled = useSettleWatcher(mine.data)

  const active = (mine.data ?? []).filter((b) => b.status === 'OPEN')
  const history = (mine.data ?? []).filter((b) => b.status !== 'OPEN')
  const shown = history.filter((b) => filter === 'all' || b.my?.status === filter)
  const staked = history.reduce((a, b) => a + (b.my?.stake ?? 0), 0)
  const nets = history.reduce((a, b) => a + (b.my ? netOf(b.my) : 0), 0)
  const returned = staked + nets
  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: 'open', label: 'Open', count: open.data?.length ?? 0 },
    { id: 'active', label: 'My active', count: active.length },
    { id: 'history', label: 'History', count: history.length },
  ]

  return (
    <div className="clubs w-full min-w-0 max-w-4xl space-y-8 px-5">
      {settled}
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
            {t.label} <span className="ml-1 rounded-sm bg-black px-1.5 py-0.5 font-mono text-xs text-white"><CountUp value={t.count} duration={0.4} /></span>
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
          <div className="grid gap-5 md:grid-cols-2"><AnimatePresence mode="popLayout">{open.data.map((b, k) => <StaggerItem key={b.id} index={k}><BetCard bet={b} linkToMatch /></StaggerItem>)}</AnimatePresence></div>
        ))}

      {tab === 'active' &&
        (mine.isPending ? (
          <PageSpinner />
        ) : mine.error ? (
          <Empty>{mine.error.message}</Empty>
        ) : active.length === 0 ? (
          <Empty>You have no active bets.</Empty>
        ) : (
          <div className="grid gap-5 md:grid-cols-2"><AnimatePresence mode="popLayout">{active.map((b, k) => <StaggerItem key={b.id} index={k}><BetCard bet={b} linkToMatch /></StaggerItem>)}</AnimatePresence></div>
        ))}

      {tab === 'history' &&
        (mine.isPending ? (
          <PageSpinner />
        ) : mine.error ? (
          <Empty>{mine.error.message}</Empty>
        ) : history.length === 0 ? (
          <Empty>No finished bets yet.</Empty>
        ) : (
          <>
            <div className="mt-box grid grid-cols-3 gap-3 bg-card p-5">
              <Stat label="Staked" value={staked} icon />
              <Stat label="Returned" value={returned} icon />
              <Stat label="Profit" value={nets} plus icon tone={nets > 0 ? 'text-emerald-500' : nets < 0 ? 'text-red-500' : undefined} />
            </div>
            <div className="flex flex-wrap gap-2">
              {FILTERS.map((f) => (
                <button key={f.id} type="button" onClick={() => setFilter(f.id)} className={cn('mt-box-sm mt-press px-3 py-1.5 text-sm font-black uppercase', filter === f.id ? 'bg-black text-white' : 'bg-card')}>
                  {f.label}
                </button>
              ))}
            </div>
            <ul className="space-y-3"><AnimatePresence mode="popLayout">{shown.map((b, k) => <StaggerItem as="li" key={b.id} index={k}><HistoryRow bet={b} /></StaggerItem>)}</AnimatePresence></ul>
          </>
        ))}
    </div>
  )
}