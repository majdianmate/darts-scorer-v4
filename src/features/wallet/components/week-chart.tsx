import { motion } from 'motion/react'
import { useReduceMotion } from '#/components/fx/reduce-motion'
import type { LedgerEntry } from '../services/get-wallet.service'

const DAYS = 7
const dayKey = (d: Date) => d.toLocaleDateString('en-CA')

/** Az elmúlt 7 nap bevétele (zöld) és költése (piros) a betöltött mozgásokból; az oszlopok egymás után nőnek fel. */
export function WeekChart({ entries }: { entries: readonly LedgerEntry[] }) {
  const reduce = useReduceMotion()
  const days = Array.from({ length: DAYS }, (_, k) => {
    const d = new Date()
    d.setDate(d.getDate() - (DAYS - 1 - k))
    return { key: dayKey(d), label: d.toLocaleDateString(undefined, { weekday: 'short' }), up: 0, down: 0 }
  })
  for (const e of entries) {
    const day = days.find((d) => d.key === dayKey(new Date(e.createdAt)))
    if (!day) continue
    if (e.amount > 0) day.up += e.amount
    else day.down += -e.amount
  }
  const max = Math.max(1, ...days.flatMap((d) => [d.up, d.down]))
  if (days.every((d) => d.up === 0 && d.down === 0)) return null
  return (
    <section className="mt-box bg-card p-5">
      <p className="font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">Last 7 days</p>
      <div className="mt-3 flex h-28 items-end gap-3">
        {days.map((d, k) => (
          <div key={d.key} className="flex flex-1 flex-col items-center gap-1">
            <div className="flex h-24 w-full items-end justify-center gap-1">
              {([['up', d.up, 'bg-emerald-400'], ['down', d.down, 'bg-red-400']] as const).map(([id, v, cls]) => (
                <motion.div
                  key={id}
                  title={`${id === 'up' ? '+' : '−'}${v.toLocaleString('en-US')}`}
                  className={`w-full max-w-5 origin-bottom border-2 border-black ${cls} ${v === 0 ? 'opacity-20' : ''}`}
                  style={{ height: `${Math.max(4, (v / max) * 100)}%` }}
                  initial={reduce ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.1 + k * 0.06 }}
                />
              ))}
            </div>
            <span className="font-mono text-[10px] font-black uppercase text-muted-foreground">{d.label}</span>
          </div>
        ))}
      </div>
    </section>
  )
}
