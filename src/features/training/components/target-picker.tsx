import { useState } from 'react'
import {
  BoardFace,
  TargetHighlight,
} from '#/features/match/components/dartboard'
import { aimLabel } from '#/features/match/lib/board'
import type { AimTarget } from '#/features/match/lib/board'
import { cn } from '#/lib/utils'
import { labelCls } from './stat-tile'

const NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1)
const RINGS = [
  { id: 'S', label: 'Single' },
  { id: 'D', label: 'Double' },
  { id: 'T', label: 'Treble' },
] as const

const key = 'training:recent-targets'
export function loadRecentTargets(): AimTarget[] {
  try {
    const raw = localStorage.getItem(key)
    const arr: unknown = raw ? JSON.parse(raw) : []
    if (!Array.isArray(arr)) return []
    return arr.flatMap((a: unknown) => {
      const o = a as { ring?: string; number?: number | null }
      const ok =
        o.ring === 'S' ||
        o.ring === 'D' ||
        o.ring === 'T' ||
        o.ring === 'SB' ||
        o.ring === 'DB'
      return ok
        ? [{ ring: o.ring as AimTarget['ring'], number: o.number ?? null }]
        : []
    })
  } catch {
    return []
  }
}
export function saveRecentTargets(list: readonly AimTarget[]) {
  try {
    localStorage.setItem(key, JSON.stringify(list))
  } catch {
    /* a böngésző tárolója nem elérhető: nem baj */
  }
}

const opt = 'num brut-flat press text-base shadow-[2px_2px_0_0_var(--ink)]'

/** Célpont választó (Lovable: "Target picker"): mini tábla, gyűrű, szám, Bull/25, legutóbbi célok, Start. */
export function TargetPicker({
  initial,
  recent,
  onStart,
  onCancel,
}: {
  initial?: AimTarget | null
  recent: readonly AimTarget[]
  onStart: (t: AimTarget) => void
  onCancel?: (() => void) | undefined
}) {
  const [target, setTarget] = useState<AimTarget>(
    initial ?? { ring: 'T', number: 20 },
  )
  const [ring, setRing] = useState<'S' | 'D' | 'T'>(
    target.ring === 'S' || target.ring === 'D' || target.ring === 'T'
      ? target.ring
      : 'T',
  )
  const isRing =
    target.ring === 'S' || target.ring === 'D' || target.ring === 'T'
  const pickRing = (r: 'S' | 'D' | 'T') => {
    setRing(r)
    setTarget({
      ring: r,
      number: isRing && target.number !== null ? target.number : 20,
    })
  }
  const pickNumber = (n: number) => setTarget({ ring, number: n })
  return (
    <section className="brut space-y-3 bg-card p-3" aria-label="Target picker">
      <div className="flex items-center gap-3">
        <svg
          viewBox="-132 -132 264 264"
          className="block aspect-square w-24 shrink-0"
          role="img"
          aria-label={`Target ${aimLabel(target)}`}
        >
          <BoardFace />
          <TargetHighlight target={target} />
        </svg>
        <div className="min-w-0">
          <p className={cn(labelCls, 'text-muted-foreground')}>Your target</p>
          <p className="num text-5xl leading-none" data-testid="picked-target">
            {aimLabel(target)}
          </p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-2" role="group" aria-label="Ring">
        {RINGS.map((r) => {
          const on = isRing && target.ring === r.id
          return (
            <button
              key={r.id}
              type="button"
              aria-pressed={on}
              onClick={() => pickRing(r.id)}
              className={cn(
                opt,
                'h-11',
                on ? 'bg-turquoise text-on-accent' : 'bg-secondary',
              )}
            >
              {r.label}
            </button>
          )
        })}
      </div>
      <div
        className="grid grid-cols-5 gap-1.5"
        role="group"
        aria-label="Segment"
      >
        {NUMBERS.map((n) => {
          const on = isRing && target.number === n
          return (
            <button
              key={n}
              type="button"
              aria-pressed={on}
              aria-label={`Segment ${n}`}
              onClick={() => pickNumber(n)}
              className={cn(
                opt,
                'h-11',
                on ? 'bg-orange text-on-accent' : 'bg-card',
              )}
            >
              {n}
            </button>
          )
        })}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          aria-pressed={target.ring === 'DB'}
          onClick={() => setTarget({ ring: 'DB', number: null })}
          className={cn(
            opt,
            'h-11',
            target.ring === 'DB' ? 'bg-orange text-on-accent' : 'bg-card',
          )}
        >
          Bull (50)
        </button>
        <button
          type="button"
          aria-pressed={target.ring === 'SB'}
          onClick={() => setTarget({ ring: 'SB', number: null })}
          className={cn(
            opt,
            'h-11',
            target.ring === 'SB' ? 'bg-orange text-on-accent' : 'bg-card',
          )}
        >
          25
        </button>
      </div>
      {recent.length > 0 ? (
        <div>
          <p className={cn(labelCls, 'mb-1 text-muted-foreground')}>
            Recent targets
          </p>
          <div className="flex flex-wrap gap-1.5">
            {recent.map((t) => (
              <button
                key={aimLabel(t)}
                type="button"
                onClick={() => {
                  setTarget(t)
                  if (t.ring === 'S' || t.ring === 'D' || t.ring === 'T')
                    setRing(t.ring)
                }}
                className="num brut-flat press h-9 bg-secondary px-2.5 text-sm"
              >
                {aimLabel(t)}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <div className="flex gap-2">
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className={cn(labelCls, 'brut-sm press h-12 bg-card px-3')}
          >
            Cancel
          </button>
        ) : null}
        <button
          type="button"
          onClick={() => onStart(target)}
          className="display brut-sm press h-12 flex-1 bg-orange text-lg text-on-accent"
        >
          Start
        </button>
      </div>
    </section>
  )
}
