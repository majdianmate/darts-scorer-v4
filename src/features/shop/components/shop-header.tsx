import { useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { useAnimate } from 'motion/react'
import { CountUp } from '#/components/fx/count-up'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { cn } from '#/lib/utils'
import { formatWolfram } from '#/features/wallet/lib/kinds'
import { POOR_EVENT } from '../lib/poor-signal'

/** Az oldal feje: cím, egyenleg és a Shop / Inventory fülváltó. */
export function ShopHeader({ kicker, title, balance, tab }: { kicker: string; title: string; balance: number | undefined; tab: 'shop' | 'inventory' }) {
  const [scope, animate] = useAnimate<HTMLAnchorElement>()
  // nincs elég Wolfram: az egyenleg gombja pirosan megrázkódik
  useEffect(() => {
    const on = () => {
      void animate(scope.current, { x: [0, -8, 8, -5, 5, 0], backgroundColor: ['#FACC15', '#EF4444', '#EF4444', '#FACC15'] }, { duration: 0.6 })
    }
    window.addEventListener(POOR_EVENT, on)
    return () => window.removeEventListener(POOR_EVENT, on)
  }, [animate, scope])
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-[var(--mt-ink)] pb-5">
      <div>
        <p className="font-mono text-xs font-black uppercase tracking-widest text-muted-foreground">{kicker}</p>
        <h1 className="cl-display text-5xl md:text-6xl" style={{ lineHeight: 1 }}>{title}</h1>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Link ref={scope} to="/wallet" className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-4 py-2.5 text-lg font-black text-[#1F2937] no-underline">
        <WolframIcon className="size-6" /> <span className="inline-block tabular-nums">{balance === undefined ? '–' : <CountUp value={balance} format={formatWolfram} />} W</span>
        </Link>
        <nav className="mt-box-sm flex bg-card">
          {(['shop', 'inventory'] as const).map((t, i) => (
            <Link
              key={t}
              to={(t === 'shop' ? '/shop' : '/inventory') as never}
              className={cn('px-4 py-2.5 text-sm font-black uppercase no-underline', i > 0 && 'border-l-[3px] border-[var(--mt-ink)]', tab === t ? 'bg-[var(--mt-ink)] text-white' : 'text-foreground')}
            >
              {t}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  )
}
