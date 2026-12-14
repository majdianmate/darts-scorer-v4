import type { CSSProperties } from 'react'
import { Check, Crown, Lock } from 'lucide-react'
import { MiniThumb } from '#/features/shop/components/item-art'
import { useTilt } from '#/features/shop/hooks/use-tilt'
import { TYPE_META } from '#/features/shop/lib/meta'
import { cn } from '#/lib/utils'
import type { Exclusive } from '../lib/exclusives'

interface Props {
  exclusive: Exclusive
  index: number
  /** Már átvette. */
  claimed: boolean
  /** Még nem vehető át (a szint vagy a prémium hiányzik). */
  locked: boolean
  /** Van-e a passnak két sávja: ekkor a prémium sáv exkluzívján korona jelzi, hogy prémium. */
  showTrack: boolean
  onOpen: () => void
}

/**
 * Egy exkluzív jutalom kis kártyája a pass-kártyán. Egérrel 3D-ben megdől és megemelkedik, a fény követi az egeret (ugyanaz a `useTilt`, mint a shopban);
 * kattintásra megnyílik az előnézet. A még nem létező (helyfoglaló) tétel halvány és nem kattintható.
 */
export function ExclusiveTile({ exclusive: e, index, claimed, locked, showTrack, onOpen }: Props) {
  const tilt = useTilt<HTMLButtonElement>(14)
  const body = (
    <>
      <span aria-hidden className="pl-tile-streak" />
      <span className="pl-tile-art">
        {e.item ? <MiniThumb item={e.item} size={76} /> : <span className="pl-tile-soon">?</span>}
        <span className="pl-tile-lv">LV {e.level}</span>
        {showTrack && e.track === 'PREMIUM' && <span className="pl-tile-track" title="Premium reward"><Crown className="size-3" strokeWidth={3} /></span>}
        {claimed ? <span className="pl-tile-badge bg-emerald-400"><Check className="size-3" strokeWidth={4} /></span> : locked && <span className="pl-tile-badge bg-[#0B1220]"><Lock className="size-3" strokeWidth={3} /></span>}
      </span>
      <span className="pl-tile-name">{e.item?.name ?? e.soon?.label ?? 'Coming soon'}</span>
      <span className="pl-tile-type">{e.item ? TYPE_META[e.item.type].singular : 'Soon'}</span>
    </>
  )
  return (
    <li className="pl-tile-wrap" style={{ '--n': index } as CSSProperties}>
      {e.item ? (
        <button type="button" {...tilt} onClick={onOpen} aria-label={`Preview ${e.item.name}`} className={cn('pl-tile', claimed && 'is-claimed')}>{body}</button>
      ) : (
        <div className="pl-tile is-soon">{body}</div>
      )}
    </li>
  )
}