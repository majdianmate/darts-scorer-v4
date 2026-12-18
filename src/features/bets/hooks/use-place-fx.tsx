import { useCallback, useState } from 'react'
import type { ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { FlyBurst } from '#/components/fx/fly-burst'
import { useReduceMotion } from '#/components/fx/reduce-motion'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'

/**
 * A fogadás leadása után (a szerver válaszára): "BET PLACED" bélyeg csapódik a szelvényre, a tét érméi a Wallet felé repülnek.
 * `fire(rect, stake)`-et a sikeres csatlakozás hívja; a `fx` elemet a szelvény (relative) gyökerébe kell tenni.
 */
export function usePlaceFx(): { fire: (rect: DOMRect, stake: number) => void; fx: ReactNode } {
  const reduce = useReduceMotion()
  const [stamp, setStamp] = useState(0)
  const [flight, setFlight] = useState<{ rect: DOMRect; n: number } | null>(null)

  const fire = useCallback(
    (rect: DOMRect, stake: number) => {
      setStamp((s) => s + 1)
      window.setTimeout(() => setStamp(0), 1800)
      if (!reduce) setFlight({ rect, n: Math.min(8, 2 + Math.round(stake / 60)) })
    },
    [reduce],
  )

  const fx = (
    <>
      <AnimatePresence>
        {stamp > 0 && (
          <motion.span
            key={stamp}
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-3 z-20 border-[4px] border-[#16A34A] bg-card/90 px-3 py-1 font-mono text-xl font-black uppercase tracking-widest text-[#16A34A]"
            initial={reduce ? { opacity: 0 } : { scale: 3, opacity: 0, rotate: -24 }}
            animate={{ scale: 1, opacity: 1, rotate: -9 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 520, damping: 22 }}
          >
            Bet placed
          </motion.span>
        )}
      </AnimatePresence>
      {flight && <FlyBurst from={flight.rect} onDone={() => setFlight(null)} stagger={0.06} items={Array.from({ length: flight.n }, (_, k) => ({ node: <WolframIcon key={k} className="size-7" />, to: '/wallet' }))} />}
    </>
  )
  return { fire, fx }
}
