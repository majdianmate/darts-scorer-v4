import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { Gift, ShoppingBag } from 'lucide-react'
import { motion, useAnimate } from 'motion/react'
import { CountUp } from '#/components/fx/count-up'
import { useReduceMotion } from '#/components/fx/reduce-motion'
import { CoinRain } from '#/features/wallet/components/coin-rain'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { useClaimDaily } from '#/features/wallet/hooks/use-claim-daily'
import { useWallet } from '#/features/wallet/hooks/use-wallet'
import { formatWolfram } from '#/features/wallet/lib/kinds'

/** A főoldal Wolfram-kártyája: pörgő egyenleg, a napi jutalom gombja (amíg felvehető, az ajándék rázkódik) és gyors linkek. Jóváíráskor érme-eső. */
export function WolframCard() {
  const { data } = useWallet()
  const claim = useClaimDaily()
  const reduce = useReduceMotion()
  const balance = data?.balance ?? 0
  const prev = useRef(balance)
  const [rain, setRain] = useState({ n: 0, count: 0 })
  const [scope, animate] = useAnimate<HTMLSpanElement>()

  useEffect(() => {
    const delta = balance - prev.current
    prev.current = balance
    if (delta === 0 || reduce) return
    void animate(scope.current, { color: [delta > 0 ? '#16A34A' : '#DC2626', 'var(--foreground)'], scale: [1.1, 1] }, { duration: 1 })
    if (delta > 0) setRain((r) => ({ n: r.n + 1, count: Math.min(20, 6 + Math.round(delta / 20)) }))
  }, [balance, reduce, animate, scope])

  const ready = !!data && !data.claimedToday
  return (
    <section className="mt-box relative bg-warning p-5 text-[#1F2937]">
      {rain.n > 0 && <CoinRain burst={rain.n} count={rain.count} />}
      <p className="font-mono text-[11px] font-black uppercase tracking-wider">Wolfram</p>
      <p className="mt-1 flex items-center gap-2">
        <WolframIcon className="size-9" />
        <span ref={scope} className="cl-display inline-block text-5xl tabular-nums" style={{ lineHeight: 1 }}>
          {data ? <CountUp value={balance} format={formatWolfram} duration={1} /> : '–'}
        </span>
      </p>
      <button
        type="button"
        disabled={!ready || claim.isPending}
        onClick={() => claim.mutate()}
        className="mt-box-sm mt-press mt-4 flex w-full items-center justify-center gap-2 bg-white px-4 py-3 font-black uppercase text-[#1F2937] disabled:opacity-60"
      >
        <motion.span className="inline-flex" animate={ready && !claim.isPending && !reduce ? { rotate: [0, -14, 14, -10, 10, 0], y: [0, -3, 0] } : { rotate: 0 }} transition={{ duration: 0.7, repeat: Infinity, repeatDelay: 2.2 }}>
          <Gift className="size-5" strokeWidth={3} />
        </motion.span>
        {!data ? '…' : data.claimedToday ? 'Daily claimed' : claim.isPending ? 'Claiming…' : 'Claim daily +10'}
      </button>
      <div className="mt-3 flex gap-2">
        <Link to="/shop" className="mt-box-sm mt-press flex flex-1 items-center justify-center gap-1.5 bg-card px-3 py-2 text-xs font-black uppercase text-foreground no-underline">
          <ShoppingBag className="size-4" strokeWidth={3} /> Shop
        </Link>
        <Link to="/wallet" className="mt-box-sm mt-press flex flex-1 items-center justify-center gap-1.5 bg-card px-3 py-2 text-xs font-black uppercase text-foreground no-underline">
          <WolframIcon className="size-4" /> Wallet
        </Link>
      </div>
    </section>
  )
}
