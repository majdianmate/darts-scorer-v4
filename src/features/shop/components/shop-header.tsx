import { Link } from '@tanstack/react-router'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { cn } from '#/lib/utils'
import { formatWolfram } from '#/features/wallet/lib/kinds'

/** Az oldal feje: cím, egyenleg és a Shop / Inventory fülváltó. */
export function ShopHeader({ kicker, title, balance, tab }: { kicker: string; title: string; balance: number | undefined; tab: 'shop' | 'inventory' }) {
  return (
    <header className="flex flex-wrap items-end justify-between gap-4 border-b-[3px] border-[var(--mt-ink)] pb-5">
      <div>
        <p className="font-mono text-xs font-black uppercase tracking-widest text-muted-foreground">{kicker}</p>
        <h1 className="cl-display text-5xl md:text-6xl" style={{ lineHeight: 1 }}>{title}</h1>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Link to="/wallet" className="mt-box-sm mt-press inline-flex items-center gap-2 bg-warning px-4 py-2.5 text-lg font-black text-[#1F2937] no-underline">
        <WolframIcon className="size-6" /> <span key={balance} className="shop-pop inline-block tabular-nums">{balance === undefined ? '–' : formatWolfram(balance)} W</span>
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
