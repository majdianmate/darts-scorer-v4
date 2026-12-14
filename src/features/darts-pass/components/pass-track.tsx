import { useEffect, useRef, type PointerEvent } from 'react'
import { ChevronLeft, ChevronRight, Gift, Star } from 'lucide-react'
import { cn } from '#/lib/utils'
import '../darts-pass.css'
import { cardState } from '../lib/card-state'
import { passDef } from '../lib/passes'
import { isMilestone, railFill } from '../lib/theme'
import type { Track } from '../lib/types'
import type { PassState } from '../services/get-pass.service'
import { RewardCard } from './reward-card'

export interface Selection {
  track: Track
  level: number
}

interface Props {
  state: PassState
  selected: Selection | null
  busyKey: string | null
  onSelect: (s: Selection) => void
  onClaim: (s: Selection) => void
  /** A kártya szeme: a tétel megnézése az animációjával. */
  onPreview: (s: Selection) => void
}

const COL = 196

/**
 * A szintek sávja a színpad alján, a magasságát a szülő adja. Egy oszlop = egy szint: felül a FREE, alul a PREMIUM jutalom, a kettő között a haladás-vonal
 * (kitöltve odáig, ahol a játékos tart, a nagy jutalmú szintek színezett csomóponttal). Ha a pass FREE sávjában van 0. szintű jutalom, az az első oszlop:
 * a kezdő ajándék (ajándék ikonnal). Oldalra görget (görgő: egy oszlop egy kattintás, húzás, nyilak)
 * és az oszlopokra beáll. A függőleges görgetést nem engedi tovább az oldalnak.
 */
export function PassTrack({ state, selected, busyKey, onSelect, onClaim, onPreview }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const drag = useRef<{ x: number; left: number; moved: boolean } | null>(null)
  const def = passDef(state.passId)
  // A 0. oszlop a kezdő ajándék (ha a pass FREE sávjában van 0. szintű jutalom); utána az 1..maxLevel szintek
  const hasStart = !!def.rewards.FREE[0]
  const levels = Array.from({ length: def.maxLevel + (hasStart ? 1 : 0) }, (_, i) => i + (hasStart ? 0 : 1))
  const col = (level: number) => (hasStart ? level : level - 1)
  const progress = state.maxed ? 1 : state.need > 0 ? state.into / state.need : 0
  const nextLevel = state.maxed ? 0 : state.level + 1

  // Betöltéskor az aktuális szint a második oszlopba áll (az első a már megvolt szint)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const target = Math.max(1, Math.min(def.maxLevel, state.level || 1))
    el.scrollLeft = Math.max(0, (col(target) - 1) * COL)
    // csak az első betöltéskor: a későbbi frissítés ne ugrassa el
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Görgő: egy kattintás = egy oszlop. Natív, nem passzív figyelő kell, hogy az oldal ne görögjön közben lefelé.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let acc = 0
    let lock = false
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      if (lock) return
      acc += Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX
      if (Math.abs(acc) < 30) return
      el.scrollBy({ left: Math.sign(acc) * COL, behavior: 'smooth' })
      acc = 0
      lock = true
      setTimeout(() => (lock = false), 220)
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [])

  const by = (n: number) => ref.current?.scrollBy({ left: n * COL, behavior: 'smooth' })
  const snap = () => {
    const el = ref.current
    if (el) el.scrollTo({ left: Math.round(el.scrollLeft / COL) * COL, behavior: 'smooth' })
  }
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return
    drag.current = { x: e.clientX, left: ref.current?.scrollLeft ?? 0, moved: false }
  }
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const el = ref.current
    if (!d || !el) return
    const dx = e.clientX - d.x
    if (Math.abs(dx) > 4 && !d.moved) {
      d.moved = true
      el.style.scrollSnapType = 'none'
    }
    if (d.moved) el.scrollLeft = d.left - dx
  }
  const onUp = () => {
    const el = ref.current
    if (drag.current?.moved && el) {
      el.style.scrollSnapType = ''
      snap()
    }
    drag.current = null
  }

  const arrow = 'mt-box-sm mt-press absolute top-1/2 z-20 hidden size-10 -translate-y-1/2 place-items-center bg-card text-foreground md:grid'

  return (
    <div className={cn('dp-track dp-track-bg relative flex min-h-0 flex-[60_1_0%]', !state.hasPremium && 'md:min-h-[290px] md:flex-[36_1_0%]')}>
      {/* Sávok felirata */}
      <div className="flex w-9 shrink-0 flex-col py-3 pl-1">
        <span className="grid flex-1 place-items-center font-mono text-[10px] font-black uppercase tracking-widest text-white/60 [writing-mode:vertical-rl] rotate-180">Free</span>
        <span className="dp-rail" aria-hidden />
        {state.hasPremium && <span className="dp-premium-text grid flex-1 place-items-center font-mono text-[10px] font-black uppercase tracking-widest [writing-mode:vertical-rl] rotate-180">Premium</span>}
      </div>

      <div className="relative min-w-0 flex-1">
        <button type="button" aria-label="Scroll left" onClick={() => by(-3)} className={cn(arrow, 'left-1')}>
          <ChevronLeft className="size-5" strokeWidth={3} />
        </button>
        <button type="button" aria-label="Scroll right" onClick={() => by(3)} className={cn(arrow, 'right-3')}>
          <ChevronRight className="size-5" strokeWidth={3} />
        </button>

        <div
          ref={ref}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
          onClickCapture={(e) => {
            // húzás végén ne kattintson rá a kártyára
            if (drag.current?.moved) {
              e.stopPropagation()
              drag.current = null
            }
          }}
          className="dp-scroll flex h-full snap-x snap-mandatory overflow-x-auto overflow-y-hidden py-3 [touch-action:pan-x]"
        >
          {levels.map((level) => {
            const fill = railFill(level, state.level, progress, state.maxed)
            const milestone = isMilestone(def, level)
            const reached = level <= state.level
            const current = level === state.level
            return (
              <div key={level} data-level={level} className={cn('flex h-full shrink-0 snap-start flex-col px-1.5', current && 'bg-white/[0.05]')} style={{ width: COL }}>
                <div className="min-h-0 flex-1"><Card state={state} track="FREE" level={level} milestone={milestone} next={level === nextLevel} progress={{ into: state.into, need: state.need }} selected={selected} busyKey={busyKey} onSelect={onSelect} onClaim={onClaim} onPreview={onPreview} /></div>
                <div className="dp-rail" aria-label={level === 0 ? 'Starter gift' : `Level ${level}`}>
                  {/* a vonal a szomszéd oszlopokkal összeér: az oszlop szélén nincs rés */}
                  <span className="dp-rail-half l"><i style={{ width: `${fill.left * 100}%` }} /></span>
                  <span className="dp-rail-half r"><i style={{ width: `${fill.right * 100}%` }} /></span>
                  <span className={cn('dp-node', reached && 'reached', milestone && 'milestone', current && 'current')}>
                    {level === 0 ? <Gift className="size-3.5" strokeWidth={2.5} /> : milestone ? <Star className="size-3.5 fill-current" strokeWidth={2} /> : level}
                  </span>
                </div>
                {state.hasPremium && <div className="min-h-0 flex-1"><Card state={state} track="PREMIUM" level={level} milestone={milestone} next={level === nextLevel} progress={{ into: state.into, need: state.need }} selected={selected} busyKey={busyKey} onSelect={onSelect} onClaim={onClaim} onPreview={onPreview} /></div>}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function Card({ state, track, level, milestone, next, progress, selected, busyKey, onSelect, onClaim, onPreview }: { state: PassState; track: Track; level: number; milestone: boolean; next: boolean; progress: { into: number; need: number } } & Pick<Props, 'selected' | 'busyKey' | 'onSelect' | 'onClaim' | 'onPreview'>) {
  const reward = passDef(state.passId).rewards[track][level]
  if (!reward) return null
  return (
    <RewardCard
      reward={reward}
      track={track}
      level={level}
      state={cardState(state, track, level)}
      milestone={milestone}
      next={next ? progress : null}
      selected={selected?.track === track && selected.level === level}
      busy={busyKey === `${track}:${level}`}
      onSelect={() => onSelect({ track, level })}
      onClaim={() => onClaim({ track, level })}
      onPreview={() => onPreview({ track, level })}
    />
  )
}