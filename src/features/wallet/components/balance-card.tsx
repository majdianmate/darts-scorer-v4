import { useEffect, useRef, useState } from 'react'
import { useAnimate } from 'motion/react'
import { CountUp } from '#/components/fx/count-up'
import { useReduceMotion } from '#/components/fx/reduce-motion'
import { formatWolfram } from '../lib/kinds'
import { CoinRain } from './coin-rain'
import { WolframIcon } from './wolfram-icon'

interface Props {
  balance: number
  earned: number
  spent: number
}

/** Az egyenleg: pörgő szám, nyereségnél zöld, költésnél piros villanás; jóváíráskor érme-eső (több Wolfram = több érme), 1000-es határ átlépésekor arany felvillanás. */
export function BalanceCard({ balance, earned, spent }: Props) {
  const reduce = useReduceMotion()
  const prev = useRef(balance)
  const [rain, setRain] = useState({ n: 0, count: 0 })
  const [scope, animate] = useAnimate<HTMLSpanElement>()
  const [card, animateCard] = useAnimate<HTMLElement>()

  useEffect(() => {
    const delta = balance - prev.current
    const before = prev.current
    prev.current = balance
    if (delta === 0 || reduce) return
    const up = delta > 0
    void animate(scope.current, { color: [up ? '#16A34A' : '#DC2626', 'var(--foreground)'], scale: [1.08, 1] }, { duration: 1.1, ease: 'easeOut' })
    if (up) setRain((r) => ({ n: r.n + 1, count: Math.min(24, 6 + Math.round(delta / 20)) }))
    if (up && Math.floor(balance / 1000) > Math.floor(before / 1000)) {
      void animateCard(card.current, { backgroundColor: ['#FACC15', 'var(--card)'] }, { duration: 1.4 })
    }
  }, [balance, reduce, animate, animateCard, scope, card])

  return (
    <section ref={card} className="mt-box relative bg-card p-5 md:col-span-2">
      {rain.n > 0 && <CoinRain burst={rain.n} count={rain.count} />}
      <p className="font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">Balance</p>
      <p className="mt-1 flex items-center gap-3">
        <WolframIcon className="size-10" />
        <span ref={scope} className="cl-display inline-block text-7xl tabular-nums" style={{ lineHeight: 1 }}>
          <CountUp value={balance} format={formatWolfram} duration={1} />
        </span>
      </p>
      <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 font-mono text-xs font-black uppercase text-muted-foreground">
        <span>Earned <span className="text-foreground"><CountUp value={earned} format={formatWolfram} duration={1.2} /></span></span>
        <span>Spent <span className="text-foreground"><CountUp value={spent} format={formatWolfram} duration={1.2} /></span></span>
      </div>
    </section>
  )
}
