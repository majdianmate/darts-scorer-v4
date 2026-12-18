import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { animate, motion } from 'motion/react'
import { Crown, Gift } from 'lucide-react'
import { CountUp } from '#/components/fx/count-up'
import { FlyBurst } from '#/components/fx/fly-burst'
import { useReduceMotion } from '#/components/fx/reduce-motion'
import { Spark } from '#/components/fx/sparks'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { formatWolfram } from '#/features/wallet/lib/kinds'
import '../darts-pass.css'
import { usePassThemeStyle } from './pass-theme'

export type HaulData =
  | { kind: 'haul'; count: number; wolfram: number; items: number; from: DOMRect | null }
  | { kind: 'premium'; name: string; from: DOMRect | null }

const GOLD = ['#FACC15', '#FDE68A', '#F59E0B']

/**
 * "Claim all" és a prémium megvásárlása utáni pillanat (a szerver válasza után).
 * Haul: egy kártya az összes jutalom összegével (pörgő Wolfram, tárgyak száma), az érmék a Walletbe, a tárgyak a Shopba repülnek.
 * Premium: korona + "Premium unlocked", arany szikraeső. Kattintásra átugorható, csökkentett mozgásnál csak fade.
 */
export function HaulCeremony({ data, onDone }: { data: HaulData; onDone: () => void }) {
  const reduce = useReduceMotion()
  const theme = usePassThemeStyle()
  const card = useRef<HTMLDivElement>(null)
  const doneRef = useRef(onDone)
  useEffect(() => {
    doneRef.current = onDone
  })
  const [phase, setPhase] = useState<'show' | 'out'>('show')
  const [from, setFrom] = useState<DOMRect | null>(null)
  const haul = data.kind === 'haul'
  const hold = reduce ? 1200 : haul ? 2400 : 2200

  useEffect(() => {
    const id = window.setTimeout(() => setPhase('out'), hold)
    return () => window.clearTimeout(id)
  }, [hold])

  useEffect(() => {
    if (phase !== 'out') return
    const el = card.current
    if (haul && el && !reduce && (data.wolfram > 0 || data.items > 0)) {
      setFrom(el.getBoundingClientRect())
      void animate(el, { opacity: 0, scale: 0.4 }, { duration: 0.35, ease: 'easeIn' })
      return
    }
    if (el && !reduce) void animate(el, { opacity: 0, y: -30, scale: 0.9 }, { duration: 0.3 })
    const id = window.setTimeout(() => doneRef.current(), 320)
    return () => window.clearTimeout(id)
  }, [phase, haul, reduce, data])

  const flyItems = haul
    ? [
        ...Array.from({ length: data.wolfram > 0 ? Math.min(8, 3 + Math.round(data.wolfram / 150)) : 0 }, (_, k) => ({ node: <WolframIcon key={`w${k}`} className="size-8" />, to: '/wallet' as const })),
        ...Array.from({ length: Math.min(6, data.items) }, (_, k) => ({ node: <Gift key={`g${k}`} className="size-8 text-[var(--dp-accent)]" strokeWidth={2.5} />, to: ['/inventory', '/shop'] as readonly string[] })),
      ]
    : []

  return createPortal(
    <div className="fixed inset-0 z-[90] grid place-items-center p-4" style={theme} onClick={() => setPhase('out')} role="presentation">
      <motion.div aria-hidden="true" className="absolute inset-0 bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: phase === 'out' ? 0 : 1 }} transition={{ duration: 0.25 }} />
      {!reduce && phase === 'show' && <motion.div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[#FACC15]" initial={{ opacity: haul ? 0.5 : 0.8 }} animate={{ opacity: 0 }} transition={{ duration: 0.6 }} />}
      <motion.div
        ref={card}
        role="status"
        className="mt-box-lg relative w-full max-w-sm bg-card p-6 text-center text-foreground"
        initial={reduce ? { opacity: 0 } : { scale: 0.3, rotate: -6, y: 70, opacity: 0 }}
        animate={{ scale: 1, rotate: 0, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 340, damping: 20 }}
      >
        {!reduce && (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/3">
            {Array.from({ length: haul ? 22 : 34 }, (_, i) => (
              <Spark key={i} i={i} k={haul ? 11 : 5} color={GOLD[i % GOLD.length] ?? '#FACC15'} reach={[70, haul ? 170 : 210]} delay={0.2 + (i % 8) * 0.04} dur={1.1} size={[8, 20]} />
            ))}
          </div>
        )}
        {data.kind === 'premium' ? (
          <>
            <motion.div className="mx-auto grid size-20 place-items-center rounded-full border-[4px] border-black bg-[#FACC15] text-black" initial={reduce ? false : { scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 14, delay: 0.25 }}>
              <Crown className="size-10" strokeWidth={3} />
            </motion.div>
            <p className="mt-4 font-mono text-xs font-black uppercase tracking-widest text-muted-foreground">{data.name}</p>
            <h2 className="cl-display text-4xl uppercase" style={{ lineHeight: 1 }}>Premium unlocked</h2>
            <p className="mt-2 text-sm font-bold text-muted-foreground">Your premium rewards are ready to claim.</p>
          </>
        ) : (
          <>
            <motion.div className="mx-auto grid size-16 place-items-center border-[3px] border-black bg-[var(--dp-accent)] text-white" initial={reduce ? false : { scale: 0, rotate: 30 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 420, damping: 14, delay: 0.2 }}>
              <Gift className="size-9" strokeWidth={3} />
            </motion.div>
            <h2 className="cl-display mt-3 text-4xl uppercase" style={{ lineHeight: 1 }}>
              <CountUp value={data.count} from={0} duration={0.8} delay={0.3} /> reward{data.count === 1 ? '' : 's'} claimed
            </h2>
            <div className="mt-4 space-y-1 font-mono text-2xl font-black tabular-nums">
              {data.wolfram > 0 && (
                <p className="flex items-center justify-center gap-2 text-emerald-500">
                  <WolframIcon className="size-7" /> +<CountUp value={data.wolfram} from={0} duration={1.2} delay={0.4} format={formatWolfram} />
                </p>
              )}
              {data.items > 0 && (
                <p className="flex items-center justify-center gap-2 text-lg">
                  <CountUp value={data.items} from={0} duration={0.8} delay={0.5} /> item{data.items === 1 ? '' : 's'}
                </p>
              )}
            </div>
          </>
        )}
      </motion.div>
      {from && <FlyBurst from={from} onDone={() => doneRef.current()} stagger={0.07} items={flyItems} />}
    </div>,
    document.body,
  )
}
