import type { CSSProperties } from 'react'
import { cn } from '#/lib/utils'

/**
 * A megnyert legek: rombusz-jelölők (kitöltött = megnyert, kontúros = még hátravan).
 * 7 leg fölött a jelölők helyett "3/10" szám látszik. A szín (`color`) a megnyert legeké, a többi ennek halvány változata.
 */
export function LegPips({ won, total, color }: { won: number; total: number; color: string }) {
  if (total > 7) {
    return (
      <span className="tp-display shrink-0 text-2xl tabular-nums" style={{ color }} aria-label={`${won} of ${total} legs`}>
        {won}/{total}
      </span>
    )
  }
  return (
    <span className="flex shrink-0 items-center gap-3" aria-label={`${won} of ${total} legs`} style={{ '--pip': color } as CSSProperties}>
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={cn('tp-pip', i < won && 'tp-pip--on')} />
      ))}
    </span>
  )
}
