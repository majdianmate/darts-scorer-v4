import { Link } from '@tanstack/react-router'
import { WolframIcon } from '#/features/wallet/components/wolfram-icon'
import { useWallet } from '../hooks/use-wallet'
import { formatWolfram } from '../lib/kinds'

/** Kis egyenleg-jelvény a pénztárca oldalára mutató linkkel (dashboard, sidebar). */
export function WalletChip() {
  const { data } = useWallet()
  return (
    <Link to="/wallet" className="mt-box-sm mt-press inline-flex items-center gap-2 bg-card px-4 py-3 text-lg font-black text-foreground no-underline">
      <WolframIcon className="size-4" />
      <span className="tabular-nums">{data ? formatWolfram(data.balance) : '–'}</span>
      <span className="font-mono text-xs uppercase text-muted-foreground">Wolfram</span>
      {data && !data.claimedToday && <span className="size-2.5 animate-pulse rounded-full bg-warning ring-2 ring-black" title="Daily reward available" />}
    </Link>
  )
}