import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { animate, motion } from 'motion/react'
import { CountUp } from '#/components/fx/count-up'
import { FlyBurst } from '#/components/fx/fly-burst'
import { useReduceMotion } from '#/components/fx/reduce-motion'
import { Spark } from '#/components/fx/sparks'
import { CoinRain } from '#/features/wallet/components/coin-rain'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { formatWolfram, signed } from '#/features/wallet/lib/kinds'
import { cn } from '#/lib/utils'
import type { BetEntryStatusName } from '../lib/bet-view'

export interface SettleEvent {
  id: string
  claim: string
  status: Exclude<BetEntryStatusName, 'ACTIVE'>
  stake: number
  /** Amennyi a számlára érkezik (nyeremény vagy visszatérítés, vesztésnél 0). */
  payout: number
}

const HEAD = {
  WON: { label: 'You won!', cls: 'bg-emerald-400 text-black' },
  LOST: { label: 'Not this time', cls: 'bg-red-400 text-black' },
  REFUNDED: { label: 'Refunded', cls: 'bg-muted text-foreground' },
} as const

/**
 * Fogadás lezárása: a szelvény középre pattan. Nyeremény: arany villanás, szikrák, érme-eső, a nyeremény pörög, majd az érmék a Walletbe repülnek.
 * Vesztés: a szelvény megremeg, elszürkül, "LOST" bélyeg (rövid, nem hangos). Visszatérítés: a tét visszarepül. Több egyszerre lezáruló fogadás egy összegző kártya.
 * Kattintásra átugorható.
 */
export function SettleCeremony({ events, onDone }: { events: SettleEvent[]; onDone: () => void }) {
  const reduce = useReduceMotion()
  const [phase, setPhase] = useState<'show' | 'out'>('show')
  const [from, setFrom] = useState<DOMRect | null>(null)
  const card = useRef<HTMLDivElement>(null)
  const doneRef = useRef(onDone)
  useEffect(() => {
    doneRef.current = onDone
  })

  const multi = events.length > 1
  const first = events.at(0)
  const total = events.reduce((a, e) => a + e.payout, 0)
  const net = total - events.reduce((a, e) => a + e.stake, 0)
  const status = multi ? (net > 0 ? 'WON' : net < 0 ? 'LOST' : 'REFUNDED') : (first?.status ?? 'LOST')
  const head = HEAD[status]
  const hold = reduce ? 1200 : status === 'WON' ? 2600 : status === 'LOST' ? 1800 : 1600

  // hossz: a kártya ennyi ideig marad, a lezárás bővítheti (új esemény érkezik) – az időzítő a darabszámra újraindul
  useEffect(() => {
    const id = window.setTimeout(() => setPhase('out'), hold)
    return () => window.clearTimeout(id)
  }, [hold, events.length])

  useEffect(() => {
    if (phase !== 'out') return
    const el = card.current
    if (total > 0 && el && !reduce) {
      setFrom(el.getBoundingClientRect())
      void animate(el, { opacity: 0, scale: 0.4, y: -20 }, { duration: 0.35, ease: 'easeIn' })
    } else {
      const id = window.setTimeout(() => doneRef.current(), 250)
      return () => window.clearTimeout(id)
    }
  }, [phase, total, reduce])

  useEffect(() => {
    const el = card.current
    if (reduce || !el || status !== 'LOST') return
    void animate(el, { x: [0, -14, 14, -10, 10, -4, 0] }, { duration: 0.5, delay: 0.35 })
  }, [status, reduce])

  if (!first) return null
  const coins = Math.min(8, 3 + Math.round(total / 100))

  return createPortal(
    <div className="fixed inset-0 z-[95] grid place-items-center p-4" onClick={() => setPhase('out')} role="presentation">
      <motion.div aria-hidden="true" className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: phase === 'out' ? 0 : 1 }} transition={{ duration: 0.25 }} />
      {status === 'WON' && !reduce && phase === 'show' && (
        <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#FACC15]" initial={{ opacity: 0.8 }} animate={{ opacity: 0 }} transition={{ duration: 0.6 }} />
      )}
      <motion.div
        ref={card}
        role="status"
        className="mt-box-lg relative w-full max-w-sm bg-card text-foreground"
        initial={reduce ? { opacity: 0 } : { scale: 0.3, rotate: status === 'LOST' ? 6 : -8, y: 80, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, y: 0, opacity: 1, filter: status === 'LOST' && !reduce ? 'grayscale(0.85)' : 'grayscale(0)' }}
        transition={{ type: 'spring', stiffness: 360, damping: 20 }}
      >
        {status === 'WON' && !reduce && <CoinRain count={14} burst={1} />}
        <header className={cn('border-b-[3px] border-[var(--mt-ink)] px-5 py-3 text-2xl font-black uppercase', head.cls)}>
          {multi ? `${events.length} bets settled` : head.label}
        </header>
        <div className="relative space-y-3 p-5">
          {status === 'WON' && !reduce && (
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-12">
              {Array.from({ length: 24 }, (_, i) => (
                <Spark key={i} i={i} k={3} color={i % 2 ? '#FACC15' : '#34D399'} reach={[60, 170]} delay={0.25 + (i % 8) * 0.03} dur={1} size={[8, 18]} />
              ))}
            </div>
          )}
          {multi ? (
            <ul className="max-h-40 space-y-1 overflow-y-auto font-mono text-xs font-black uppercase">
              {events.map((e) => (
                <li key={e.id} className="flex items-center justify-between gap-3">
                  <span className="min-w-0 flex-1 truncate normal-case">{e.claim}</span>
                  <span className={cn('tabular-nums', e.payout - e.stake > 0 ? 'text-emerald-500' : e.payout - e.stake < 0 ? 'text-red-500' : 'text-muted-foreground')}>{signed(e.payout - e.stake)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-lg font-black leading-tight">{first.claim}</p>
          )}
          <p className={cn('flex items-center gap-2 font-mono text-5xl font-black tabular-nums', net > 0 ? 'text-emerald-500' : net < 0 ? 'text-red-500' : 'text-muted-foreground')}>
            <WolframIcon className="size-9" />
            {net > 0 ? '+' : net < 0 ? '−' : ''}
            <CountUp value={Math.abs(net)} from={0} duration={1.1} delay={0.4} format={formatWolfram} />
          </p>
          <p className="font-mono text-xs font-bold uppercase text-muted-foreground">Stake {formatWolfram(events.reduce((a, e) => a + e.stake, 0))} · returned {formatWolfram(total)}</p>
          {status === 'LOST' && !multi && (
            <motion.span
              aria-hidden="true"
              className="pointer-events-none absolute right-4 top-4 border-[4px] border-[#DC2626] px-3 py-1 font-mono text-2xl font-black uppercase tracking-widest text-[#DC2626]"
              initial={reduce ? false : { scale: 3.2, opacity: 0, rotate: -25 }}
              animate={{ scale: 1, opacity: 1, rotate: -12 }}
              transition={{ type: 'spring', stiffness: 520, damping: 22, delay: 0.3 }}
            >
              Lost
            </motion.span>
          )}
        </div>
      </motion.div>
      {from && <FlyBurst from={from} onDone={() => doneRef.current()} stagger={0.07} items={Array.from({ length: coins }, (_, k) => ({ node: <WolframIcon key={k} className="size-8" />, to: '/wallet' }))} />}
    </div>,
    document.body,
  )
}
