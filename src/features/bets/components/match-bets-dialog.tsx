import { ChevronRight, Lock, Plus, Tv } from 'lucide-react'
import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { PageSpinner } from '#/features/auth/components/page-spinner'
import { Dialog } from '#/features/match/components/dialog'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { useWallet } from '#/features/wallet/hooks/use-wallet'
import { formatWolfram } from '#/features/wallet/lib/kinds'
import { cn } from '#/lib/utils'
import { useMatchBets } from '../hooks/use-bets'
import { useSettleWatcher } from '../hooks/use-settle-watcher'
import type { BetView } from '../lib/bet-view'
import { BetSlip } from './bet-slip'
import { CreateBetModal } from './create-bet-modal'
import { MarketRow } from './market-row'
import type { SlipSide } from './market-row'
import { WhyPanel } from './why-panel'

export interface BuilderTeam {
  id: string
  name: string
  color: string
  players: { id: string; name: string }[]
}

/** m:ss alakban. */
const clock = (ms: number) => `${Math.floor(ms / 60_000)}:${String(Math.floor((ms % 60_000) / 1000)).padStart(2, '0')}`

/** A fogadás hátralévő ideje: visszaszámol, a végén újratölti az adatot. */
function Countdown({ ms, onEnd }: { ms: number; onEnd: () => void }) {
  const [left, setLeft] = useState(ms)
  const endRef = useRef(onEnd)
  useEffect(() => {
    endRef.current = onEnd
  })
  useEffect(() => {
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
  return (
    <span role="timer" aria-live="off" className={cn('mt-box-sm inline-flex items-center gap-2 px-3 py-2 font-mono text-sm font-black uppercase tabular-nums', left < 30_000 ? 'animate-pulse bg-foreground text-background' : 'bg-muted')}>
      Betting closes in{' '}
      {/* az utolsó 10 másodpercben minden másodperc "ver" */}
      <motion.span key={left < 10_000 ? Math.ceil(left / 1000) : 'calm'} className="inline-block" initial={left < 10_000 ? { scale: 1.5 } : false} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 600, damping: 14 }}>
        {clock(left)}
      </motion.span>
    </span>
  )
}

const SECTIONS = [
  { id: 'winner', label: 'Winner', metrics: ['WINNER'] },
  { id: 'checkouts', label: 'Checkouts', metrics: ['HIGHEST_CHECKOUT', 'ANY_CHECKOUT', 'CHECKOUT_PCT'] },
  { id: 'legs', label: 'Legs', metrics: ['FINAL_LEGS', 'FINAL_SCORE'] },
] as const

const sectionOf = (b: BetView) => SECTIONS.find((s) => (s.metrics as readonly string[]).includes(b.metric))?.id ?? 'scoring'
const initials = (name: string) => name.split(/\s+/).map((w) => w.at(0) ?? '').join('').slice(0, 2).toUpperCase() || '?'
const chipCls = 'mt-box-sm bg-muted px-2.5 py-1 font-mono text-xs font-black uppercase'

const WHY_NOT = [
  'Winner is always open. Other markets appear only when the model puts the chance between 5% and 90%.',
  'On team matches (2v2) only the winner and legs are offered; on sets matches only the winner.',
  'Checkout %, 100+ scores and 180 specials are no longer offered; use “Highest visit” and “A checkout” instead.',
  'The match must still be open for bets: until 3 minutes after the first dart.',
]

interface Props {
  matchId: string
  teams: BuilderTeam[]
  onClose: () => void
}

/** A meccs fogadásai: fejléc-kártya, piaclista szekciókkal, "Why these odds?" panel és fogadási szelvény; új fogadás külön ablakban. */
export function MatchBetsDialog({ matchId, onClose }: Props) {
  const { data, isPending, error, refetch } = useMatchBets(matchId)
  const { data: wallet } = useWallet()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [side, setSide] = useState<SlipSide>('AGREE')
  const [creating, setCreating] = useState(false)
  const [whyNot, setWhyNot] = useState(false)

  const bets = useMemo(() => data?.bets ?? [], [data])
  const settled = useSettleWatcher(data?.bets)
  const groups = useMemo(() => {
    const all = [...SECTIONS.map((s) => ({ id: s.id, label: s.label })), { id: 'scoring', label: 'Scoring' }]
    return all.map((g) => ({ ...g, bets: bets.filter((b) => sectionOf(b) === g.id) })).filter((g) => g.bets.length > 0)
  }, [bets])
  const selected = bets.find((b) => b.id === selectedId) ?? bets.find((b) => b.status === 'OPEN') ?? bets.at(0) ?? null
  const match = data?.match ?? null
  const counting = !!data && data.closesInMs !== null && data.closesInMs > 0
  const closed = !!data && !data.canOpen && !counting && !data.participant

  return (
    <Dialog title="Bets" onClose={creating ? () => undefined : onClose} tone="bg-warning text-[#1F2937]" wide>
      <div className="max-h-[80vh] space-y-4 overflow-y-auto p-5">
        <div className="flex items-center justify-between gap-3">
          <p className="font-bold text-muted-foreground">Pick a market, check the chart, place your bet.</p>
          <span className="mt-box-sm inline-flex shrink-0 items-center gap-2 bg-[#3a2f14] px-3 py-1.5 font-mono font-black">
            <WolframIcon className="size-4" /> <span className="tabular-nums">{wallet ? formatWolfram(wallet.balance) : '–'} W</span>
          </span>
        </div>

        {isPending ? (
          <PageSpinner />
        ) : error ? (
          <p className="font-bold text-muted-foreground">{error.message}</p>
        ) : (
          <>
            {match && (
              <header className="mt-box bg-card p-4">
                <div className="flex flex-wrap items-center gap-2">
                  {match.live && (
                    <span className="inline-flex items-center gap-1.5 bg-red-600 px-2.5 py-1 font-mono text-xs font-black uppercase text-white">
                      <span className="size-1.5 rounded-full bg-white" /> Live
                    </span>
                  )}
                  <span className={chipCls}>{match.startingScore}</span>
                  <span className={chipCls}>{match.outMode.replace('_', '-')}</span>
                  <span className={chipCls}>{match.formatLabel}</span>
                  <span className="flex-1" />
                  {match.live && (
                    <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 font-mono text-xs font-black uppercase underline">
                      <Tv className="size-4" /> Watch live
                    </button>
                  )}
                </div>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                  {match.teams.map((t, i) => (
                    <Fragment key={t.id}>
                    {i === 1 && <span className="font-mono text-sm font-black text-muted-foreground">vs</span>}
                    <div className={cn('flex items-center gap-3', i === 1 && 'flex-row-reverse')}>
                      <span className="flex">
                        {t.players.map((p, k) => (
                          <span key={p.id} className={cn('grid size-9 place-items-center border-2 border-black text-sm font-black text-black', k > 0 && '-ml-2')} style={{ background: t.color }}>{initials(p.name)}</span>
                        ))}
                      </span>
                      <span className="text-2xl font-black uppercase tracking-tight">{t.name}</span>
                    </div>
                    </Fragment>
                  ))}
                </div>
                {counting && data.closesInMs !== null ? (
                  <div className="mt-3"><Countdown ms={data.closesInMs} onEnd={() => void refetch()} /></div>
                ) : (
                  closed && (
                    <p className="mt-box-sm mt-3 inline-flex items-center gap-2 bg-black px-3 py-2 font-mono text-sm font-black uppercase text-white"><Lock className="size-4" /> Betting closed</p>
                  )
                )}
              </header>
            )}

            {data.participant && <p className="font-mono text-xs font-bold uppercase text-muted-foreground">You are part of this match, so you can only watch the bets.</p>}
            {closed && (
              <p className="mt-box-sm flex items-center gap-2 bg-muted px-4 py-3 font-black" style={{ backgroundImage: 'repeating-linear-gradient(135deg, transparent 0 8px, rgba(255,255,255,0.05) 8px 16px)' }}>
                <Lock className="size-4" /> Betting closed.
              </p>
            )}

            <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)]">
              <div className="space-y-5">
                {data.canOpen && (
                  <div className="mt-box flex flex-wrap items-center justify-between gap-3 bg-muted p-4">
                    <div>
                      <p className="text-xl font-black uppercase leading-tight">Your prediction.<br />Your bet.</p>
                      <p className="mt-1 text-sm font-bold text-muted-foreground">Choose a statistic and target. We calculate the odds.</p>
                    </div>
                    <button type="button" onClick={() => setCreating(true)} className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-5 py-3 text-lg font-black uppercase text-[#1F2937]">
                      <Plus className="size-5" strokeWidth={3} /> Create bet
                    </button>
                  </div>
                )}
                {bets.length === 0 && <p className="font-bold text-muted-foreground">{match?.support === 'none' ? 'Bets are not available for this match.' : 'No bets on this match yet.'}</p>}
                {groups.map((g) => (
                  <section key={g.id}>
                    <h3 className="mb-3 text-2xl font-black uppercase tracking-tight">{g.label}</h3>
                    <ul className="space-y-3">
                      {g.bets.map((b) => (
                        <MarketRow
                          key={b.id}
                          bet={b}
                          selected={selected?.id === b.id}
                          side={side}
                          onSelect={(s) => {
                            setSelectedId(b.id)
                            if (s) setSide(s)
                          }}
                        />
                      ))}
                    </ul>
                  </section>
                ))}
                <div>
                  <button type="button" onClick={() => setWhyNot((v) => !v)} aria-expanded={whyNot} className="inline-flex items-center gap-1.5 font-mono text-xs font-black uppercase underline">
                    <ChevronRight className={cn('size-4', whyNot && 'rotate-90')} /> Why isn’t there a bet on…?
                  </button>
                  {whyNot && <ul className="mt-2 space-y-1 text-sm font-bold text-muted-foreground">{WHY_NOT.map((t) => <li key={t}>· {t}</li>)}</ul>}
                </div>
              </div>
              <div className="space-y-4 lg:sticky lg:top-0 lg:self-start">
                {selected && <WhyPanel model={selected.model} defaultLabel={selected.subjectName} />}
                <BetSlip bet={selected} side={side} onSide={setSide} />
              </div>
            </div>
          </>
        )}
      </div>
      {settled}
      {creating && data?.match && (
        <CreateBetModal
          matchId={matchId}
          matchTitle={data.match.teams.map((t) => t.name).join(' vs ')}
          catalog={data.catalog}
          onCreated={(id) => {
            setSelectedId(id)
            setSide('AGREE')
          }}
          onClose={() => setCreating(false)}
        />
      )}
    </Dialog>
  )
}
