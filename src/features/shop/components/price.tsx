import { Hexagon } from 'lucide-react'
import { formatWolfram } from '#/features/wallet/lib/kinds'

/** Ár Wolframban (W + hatszög-ikon). */
export function Price({ amount, struck, className }: { amount: number; struck?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1.5 font-black tabular-nums ${struck ? 'text-sm text-muted-foreground line-through' : 'text-lg'} ${className ?? ''}`}>
      {!struck && <Hexagon className="size-4 text-warning" strokeWidth={3} />}
      {formatWolfram(amount)} W
    </span>
  )
}
