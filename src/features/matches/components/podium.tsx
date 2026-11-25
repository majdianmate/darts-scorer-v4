import { useEffect, useState, type ReactNode } from 'react'
import { Crown } from 'lucide-react'
import { onColor } from '#/features/clubs/lib/colors'
import { cn } from '#/lib/utils'

export interface PodiumEntry {
  id: string
  name: string
  /** A rangsorolt érték, ahogy meg kell jelennie (pl. "1038" vagy "85.0"). */
  value: string | number
  /** A sáv színe (pl. a csapat színe); nélküle a helyezéshez tartozó alapszín. */
  color?: string
  /** Opcionális avatar a név fölött. */
  avatar?: ReactNode
}

interface Props {
  /** A helyezés szerint csökkenő sorrendben (az első a győztes); legfeljebb az első 3 jelenik meg. */
  entries: PodiumEntry[]
  /** A érték neve, a szám alatt (pl. "ELO"). */
  label?: string
}

/** A sávok magassága helyezésenként (rem). */
const HEIGHTS = [10, 7.5, 5.5]

/** A helyezés alapszíne, ha nincs megadva szín. */
const BASE = [
  'bg-warning text-[#1F2937]',
  'bg-card text-foreground',
  'bg-muted text-foreground',
]

/** Pódium: egymás mellett a sávok, középen a legmagasabb (1.), balra a 2., jobbra a 3. */
export function Podium({ entries, label }: Props) {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const id = requestAnimationFrame(() => setReady(true))
    return () => cancelAnimationFrame(id)
  }, [])

  const top = entries.slice(0, 3).map((entry, rank) => ({ entry, rank }))
  // Megjelenítési sorrend: 2., 1., 3. (ha nincs 3 résztvevő, a többi a helyén marad)
  const order = [top[1], top[0], top[2]].filter((x): x is (typeof top)[number] => Boolean(x))

  if (order.length === 0) return null

  return (
    <div className="grid items-end gap-3 sm:gap-5" style={{ gridTemplateColumns: `repeat(${order.length}, minmax(0, 1fr))` }}>
      {order.map(({ entry, rank }) => {
        const first = rank === 0
        const style = entry.color ? { background: entry.color, color: onColor(entry.color) } : undefined
        return (
          <div key={entry.id} className="flex min-w-0 flex-col items-center gap-2">
            {first && <Crown className="size-8 text-warning" strokeWidth={3} aria-label="Winner" />}
            {entry.avatar}
            <p className={cn('max-w-full truncate text-center font-black uppercase', first ? 'text-2xl' : 'text-lg')}>{entry.name}</p>
            <div
              className={cn(
                'mt-box-sm flex w-full flex-col items-center justify-start gap-1 overflow-hidden px-2 pt-3 motion-safe:transition-[height] motion-safe:duration-700 motion-safe:ease-out',
                !entry.color && BASE[rank],
              )}
              style={{ ...style, height: ready ? `${HEIGHTS[rank]}rem` : '1rem' }}
            >
              <span className="cl-display text-5xl leading-none sm:text-6xl">{rank + 1}</span>
              <span className="truncate text-xl font-black tabular-nums">{entry.value}</span>
              {label && <span className="font-mono text-[10px] font-black uppercase tracking-wider opacity-70">{label}</span>}
            </div>
          </div>
        )
      })}
    </div>
  )
}