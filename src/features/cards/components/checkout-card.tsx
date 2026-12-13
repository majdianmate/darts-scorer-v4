import { cn } from '#/lib/utils'
import '../cards.css'
import { CARD_RARITY_META, cardName, cardRarity, cardRoute, howLabel, type OwnedCard } from '../lib/checkout-cards'

interface Props {
  value: number
  /** Hányszor szállt ki erről (0 = még nincs meg). */
  count: number
  firstAt?: string
  /** Az első kiszállás nyilai / nyílszáma (a "saját" sorhoz). */
  how?: Pick<OwnedCard, 'darts' | 'dartsThrown'>
  className?: string
}

/** Egy kiszálló kártya: a megszerzett színes (a legendary csillog), a hiányzó szürke és kérdőjeles. */
export function CheckoutCard({ value, count, firstAt, how, className }: Props) {
  const rarity = CARD_RARITY_META[cardRarity(value)]
  const owned = count > 0
  const name = cardName(value)
  const title = owned
    ? `${value}${name ? ` · ${name}` : ''} · ${rarity.label} · ${count}× ${firstAt ? `· first ${new Date(firstAt).toLocaleDateString()}` : ''}`
    : `${value} · ${rarity.label} · not yet`

  return (
    <div
      title={title}
      className={cn(
        'mt-box-sm relative flex aspect-[5/7] flex-col overflow-hidden text-[#0B1220]',
        owned ? 'cc-new' : 'bg-muted text-muted-foreground',
        owned && cardRarity(value) === 'legendary' && 'cc-foil',
        className,
      )}
      style={owned ? { background: `linear-gradient(160deg, ${rarity.color}, ${rarity.deep})` } : undefined}
    >
      <div className="flex items-center justify-between px-2 pt-1.5 font-mono text-[9px] font-black uppercase tracking-wider">
        <span>{rarity.label}</span>
        {owned && count > 1 && <span className="border-2 border-[#0B1220] bg-white/80 px-1 text-[#0B1220]">×{count}</span>}
      </div>
      <div className="grid flex-1 place-items-center">
        <span className={cn('cl-display text-5xl tabular-nums sm:text-6xl', !owned && 'opacity-30')} style={{ lineHeight: 1 }}>
          {value}
        </span>
      </div>
      <div className="px-2 pb-2 text-center">
        <p className="truncate text-[10px] font-black uppercase">{owned ? (name ?? 'Checkout') : '???'}</p>
        {owned ? (
          <div className="mt-0.5 space-y-px font-mono text-[9px] font-bold uppercase leading-tight">
            <p className="truncate opacity-70">Std · {cardRoute(value)}</p>
            <p className="truncate">You · {how ? howLabel(how) : 'Score only'}</p>
          </div>
        ) : (
          <p className="truncate font-mono text-[9px] font-bold uppercase opacity-40">Not yet</p>
        )}
      </div>
    </div>
  )
}