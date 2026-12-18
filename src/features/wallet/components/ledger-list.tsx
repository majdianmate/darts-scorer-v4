import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { useReduceMotion } from '#/components/fx/reduce-motion'
import { cn } from '#/lib/utils'
import { KIND_META, formatWolfram, signed } from '../lib/kinds'
import type { LedgerEntry } from '../services/get-wallet.service'

const when = (iso: string) => new Date(iso).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

/** A mozgások listája: az új sor felülről becsúszik és arany színnel világít, az összegjelvény megpattan, a sorra kattintva a részletek simán kinyílnak. */
export function LedgerList({ entries }: { entries: readonly LedgerEntry[] }) {
  const reduce = useReduceMotion()
  const [open, setOpen] = useState<string | null>(null)
  // az első betöltéskor lévő sorok nem animálnak, csak a később érkezők
  const initial = useRef(new Set(entries.map((e) => e.id)))
  return (
    <ul className="space-y-3">
      <AnimatePresence initial={false}>
        {entries.map((e) => {
          const meta = KIND_META[e.kind]
          const fresh = !initial.current.has(e.id) && Date.now() - new Date(e.createdAt).getTime() < 120_000
          const isOpen = open === e.id
          return (
            <motion.li
              key={e.id}
              layout={reduce ? false : 'position'}
              initial={fresh && !reduce ? { opacity: 0, y: -28, scale: 0.97 } : false}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 380, damping: 30 }}
              className="mt-box-sm overflow-hidden bg-card"
            >
              <motion.button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen(isOpen ? null : e.id)}
                className="flex w-full flex-wrap items-center gap-3 px-4 py-3 text-left"
                initial={fresh && !reduce ? { backgroundColor: '#FACC15' } : false}
                animate={{ backgroundColor: 'rgba(250,204,21,0)' }}
                transition={{ duration: 1.6 }}
              >
                <span className={cn('border-2 border-black px-2 py-0.5 text-[10px] font-black uppercase text-black', meta.cls)}>{meta.label}</span>
                <span className="min-w-0 flex-1 truncate font-black">{e.reason}</span>
                <span className="font-mono text-xs font-bold uppercase text-muted-foreground">{when(e.createdAt)}</span>
                <motion.span
                  className={cn('rounded-sm border-2 border-black px-2 py-0.5 font-mono text-sm font-black tabular-nums', e.amount > 0 ? 'bg-emerald-400 text-black' : 'bg-red-400 text-black')}
                  initial={fresh && !reduce ? { scale: 0.4, rotate: e.amount > 0 ? -12 : 12 } : false}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 14, delay: 0.15 }}
                >
                  {signed(e.amount)}
                </motion.span>
                <span className="w-24 text-right font-mono text-xs font-bold tabular-nums text-muted-foreground">= {formatWolfram(e.balanceAfter)}</span>
                <ChevronDown className={cn('size-4 text-muted-foreground transition-transform', isOpen && 'rotate-180')} strokeWidth={3} />
              </motion.button>
              <AnimatePresence initial={false}>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-t-[3px] border-dashed border-[var(--mt-ink)]/40 px-4 py-3 font-mono text-xs font-bold uppercase">
                      <dt className="text-muted-foreground">Reason</dt>
                      <dd className="normal-case">{e.reason}</dd>
                      <dt className="text-muted-foreground">Before</dt>
                      <dd className="tabular-nums">{formatWolfram(e.balanceAfter - e.amount)} W</dd>
                      <dt className="text-muted-foreground">After</dt>
                      <dd className="tabular-nums">{formatWolfram(e.balanceAfter)} W</dd>
                      <dt className="text-muted-foreground">When</dt>
                      <dd>{new Date(e.createdAt).toLocaleString()}</dd>
                    </dl>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.li>
          )
        })}
      </AnimatePresence>
    </ul>
  )
}
