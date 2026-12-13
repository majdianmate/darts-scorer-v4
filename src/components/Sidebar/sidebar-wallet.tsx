import { Link } from '@tanstack/react-router'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { useWallet } from '#/features/wallet/hooks/use-wallet'
import { formatWolfram } from '#/features/wallet/lib/kinds'

/** Összecsukott sávban kicsi, hogy beférjen: 1 234 → 1.2k */
const compact = (n: number) => (n >= 10_000 ? `${Math.round(n / 1000)}k` : n >= 1_000 ? `${(n / 1000).toFixed(1)}k` : String(n))

/** A Wolfram-egyenleg a sidebarban, a pénztárca oldalára mutat. Pont: a napi jutalom még felvehető. */
export function SidebarWallet({ collapsed, onNavigate }: { collapsed: boolean; onNavigate?: () => void }) {
  const { data } = useWallet()
  const dot = !!data && !data.claimedToday

  if (collapsed) {
    return (
      <Link to="/wallet" onClick={onNavigate} aria-label={data ? `Wallet: ${formatWolfram(data.balance)} Wolfram` : 'Wallet'} title={data ? `${formatWolfram(data.balance)} Wolfram` : 'Wallet'}
        className="sb-focus sb-press relative mx-auto flex size-12 flex-col items-center justify-center gap-0.5 border-[3px] border-[var(--sb-ink)] bg-background text-foreground no-underline">
        <WolframIcon className="size-4" />
        <span className="sb-label text-[9px] tracking-normal tabular-nums">{data ? compact(data.balance) : '–'}</span>
        {dot && <span className="absolute -right-1.5 -top-1.5 size-3 animate-pulse rounded-full border-2 border-[var(--sb-ink)] bg-warning" />}
      </Link>
    )
  }

  return (
    <Link to="/wallet" onClick={onNavigate} aria-label="Wallet"
      className="sb-focus sb-press relative flex items-center gap-3 border-[3px] border-[var(--sb-ink)] bg-background px-3 py-2 text-foreground no-underline">
      <WolframIcon className="size-4" />
      <span className="min-w-0 flex-1">
        <span className="sb-display block text-[15px] leading-none tabular-nums">{data ? formatWolfram(data.balance) : '–'}</span>
        <span className="sb-label mt-1 block text-[9px] tracking-[0.2em] text-muted-foreground">Wolfram</span>
      </span>
      {dot && <span className="sb-label shrink-0 border-2 border-[var(--sb-ink)] bg-warning px-1.5 py-0.5 text-[9px] tracking-wider text-[#1F2937]">+10</span>}
    </Link>
  )
}