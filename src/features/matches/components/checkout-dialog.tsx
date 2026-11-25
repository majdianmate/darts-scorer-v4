import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '#/lib/utils'
import { possibleDarts, possibleDoubles } from '../lib/checkout'
import type { Finish, OutMode } from '../lib/visit-input'

const WORD: Record<OutMode, string> = { DOUBLE: 'at a double', MASTER: 'at a treble', STRAIGHT: 'at the finish' }

function Choice({
  value,
  disabled,
  selected,
  onPick,
  onSelect,
}: {
  value: number
  disabled: boolean
  selected: boolean
  onPick: (v: number) => void
  onSelect: (v: number) => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onPick(value)}
      onMouseEnter={() => onSelect(value)}
      onFocus={() => onSelect(value)}
      className={cn(
        'mt-box-sm mt-press flex flex-1 flex-col items-center gap-2 px-4 py-5',
        selected ? 'bg-warning text-[#1F2937]' : 'bg-card text-foreground',
        disabled && 'pointer-events-none opacity-30',
      )}
    >
      <span className="flex h-6">
        {Array.from({ length: value }, (_, i) => (
          <ArrowUpRight key={i} className="size-6" strokeWidth={3} />
        ))}
      </span>
      <span className="text-5xl font-black tabular-nums leading-none">{value}</span>
    </button>
  )
}

/**
 * Közös billentyűkezelés: a számgomb azonnal ment, a nyilak kijelölnek, az Enter a kijelöltet menti,
 * az Esc visszalép / megszakít. A háttérben lévő beviteli mező nem kap billentyűt.
 */
function useChoiceKeys(values: number[], sel: number | null, setSel: (v: number | null) => void, pick: (v: number) => void, escape: () => void) {
  useEffect(() => {
    ;(document.activeElement as HTMLElement | null)?.blur()
  }, [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') return
      e.preventDefault()
      e.stopPropagation()
      if (e.key === 'Escape') return escape()
      if (e.key === 'Enter') {
        if (sel !== null && values.includes(sel)) pick(sel)
        return
      }
      const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
      if (step !== 0 && values.length > 0) {
        const at = sel === null ? -1 : values.indexOf(sel)
        const next = at === -1 ? (step === 1 ? 0 : values.length - 1) : (at + step + values.length) % values.length
        setSel(values[next] ?? null)
        return
      }
      if (/^\d$/.test(e.key) && values.includes(Number(e.key))) pick(Number(e.key))
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  })
}

interface FinishProps {
  /** A kiszálló pontja (= a maradék a kör előtt). */
  total: number
  outMode: OutMode
  /** Ha a nyilak ismertek (nyilankénti mód): hány nyíl ment el; ilyenkor csak a duplára / triplára dobottakat kérdezi. */
  knownDarts?: number | null
  /** Hamis (straight out): csak a nyilak számát kérdezi. */
  askDoubles?: boolean
  onConfirm: (finish: Finish) => void
  onCancel: () => void
}

/**
 * Kiszállónál: hány nyíl ment el, és ebből hány a kiszálló nyílra (double outnál duplára, master outnál triplára).
 * Master outnál a lábat dupla is zárhatja, ezért ott a 0 is elfogadott.
 */
export function CheckoutDialog({ total, outMode, knownDarts = null, askDoubles = true, onConfirm, onCancel }: FinishProps) {
  const master = outMode === 'MASTER'
  const darts = possibleDarts(total, outMode)
  const [n, setN] = useState<number | null>(knownDarts)
  const [sel, setSel] = useState<number | null>(null)

  const optionsFor = (count: number): number[] => {
    if (master) return Array.from({ length: count + 1 }, (_, i) => i) // 0..n
    const possible = possibleDoubles(total, count, outMode)
    // Ismert nyilaknál nem találgatunk: ha a kombináció nem ismerhető fel, bármelyik 1..n érték elfogadott.
    return possible.length > 0 || knownDarts === null ? possible : Array.from({ length: count }, (_, i) => i + 1)
  }
  const options = n === null ? [] : optionsFor(n)
  const enabled = n === null ? darts : options

  const confirm = (dartsThrown: number, doubleAttempts: number) =>
    onConfirm(knownDarts === null ? { dartsThrown, doubleAttempts } : { doubleAttempts })

  const pickDarts = (v: number) => {
    if (!darts.includes(v)) return
    if (!askDoubles) return confirm(v, 0)
    const opts = optionsFor(v)
    if (opts.length === 1) confirm(v, opts[0] ?? 1)
    else {
      setN(v)
      setSel(null)
    }
  }
  const pickDoubles = (a: number) => {
    if (n !== null && options.includes(a)) confirm(n, a)
  }
  const pick = n === null ? pickDarts : pickDoubles

  useChoiceKeys(enabled, sel, setSel, pick, () => {
    if (n !== null && knownDarts === null) {
      setN(null)
      setSel(null)
    } else onCancel()
  })

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" onClick={onCancel}>
      <div role="dialog" aria-label="Checkout" onClick={(e) => e.stopPropagation()} className="mt-box w-full max-w-md bg-card p-5 text-foreground">
        <p className="font-mono text-[11px] font-black uppercase tracking-widest text-muted-foreground">Checkout {total}</p>

        {n === null && darts.length === 0 ? (
          <>
            <h2 className="mt-1 text-2xl font-black">{total} can't be checked out</h2>
            <p className="mt-2 text-sm font-bold text-muted-foreground">No combination of three darts finishes {total}. Check the score.</p>
            <button type="button" onClick={onCancel} className="mt-box-sm mt-press mt-4 bg-card px-4 py-2 font-black uppercase">Back</button>
          </>
        ) : n === null ? (
          <>
            <h2 className="mt-1 text-2xl font-black">How many darts did you throw?</h2>
            <div className="mt-4 flex gap-3">
              {[1, 2, 3].map((v) => (
                <Choice key={v} value={v} disabled={!darts.includes(v)} selected={sel === v} onPick={pickDarts} onSelect={setSel} />
              ))}
            </div>
            {darts[0] !== undefined && darts[0] > 1 && <p className="mt-3 text-xs font-bold text-muted-foreground">{total} can't be thrown with fewer than {darts[0]} darts.</p>}
          </>
        ) : (
          <>
            <h2 className="mt-1 text-2xl font-black">How many of the {n} were {WORD[outMode]}?</h2>
            <div className="mt-4 flex gap-3">
              {(master ? Array.from({ length: n + 1 }, (_, i) => i) : Array.from({ length: n }, (_, i) => i + 1)).map((v) => (
                <Choice key={v} value={v} disabled={!options.includes(v)} selected={sel === v} onPick={pickDoubles} onSelect={setSel} />
              ))}
            </div>
          </>
        )}

        <p className="mt-4 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Press a number · ←/→ select, Enter confirm · Esc {n !== null && knownDarts === null ? 'back' : 'cancel'}
        </p>
      </div>
    </div>
  )
}

interface DoublesProps {
  /** A maradék a kör előtt. */
  remaining: number
  outMode: OutMode
  /** Legfeljebb ennyi nyíl mehetett a kiszálló nyílra (a maradékból és a pontból kiszámolva). */
  max: number
  onConfirm: (doubleAttempts: number) => void
  onCancel: () => void
}

/**
 * Nem kiszálló körnél, ha ki lehetett szállni: 1. hány nyilat dobtál a kiszállóra (0–3), 2. ebből hányat duplára
 * (master outnál triplára). Az Enter az alapértéket (0) menti, 0-nál a második kérdés kimarad.
 */
export function DoublesDialog({ remaining, outMode, max, onConfirm, onCancel }: DoublesProps) {
  const [n, setN] = useState<number | null>(null)
  const [sel, setSel] = useState<number | null>(0)
  const limit = n === null ? 3 : Math.min(n, max)
  const values = Array.from({ length: limit + 1 }, (_, i) => i)

  const pick = (v: number) => {
    if (n === null) {
      if (v === 0) return onConfirm(0)
      setN(v)
      setSel(0)
    } else onConfirm(v)
  }

  useChoiceKeys(values, sel, setSel, pick, () => {
    if (n !== null) {
      setN(null)
      setSel(0)
    } else onCancel()
  })

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" onClick={onCancel}>
      <div role="dialog" aria-label="Darts at the finish" onClick={(e) => e.stopPropagation()} className="mt-box w-full max-w-md bg-card p-5 text-foreground">
        <p className="font-mono text-[11px] font-black uppercase tracking-widest text-muted-foreground">{remaining} left</p>
        <h2 className="mt-1 text-2xl font-black">
          {n === null ? 'How many darts did you throw at the checkout?' : `How many of the ${n} were ${WORD[outMode]}?`}
        </h2>
        <div className="mt-4 flex gap-3">
          {[0, 1, 2, 3].map((v) => (
            <Choice key={v} value={v} disabled={v > limit} selected={sel === v} onPick={pick} onSelect={setSel} />
          ))}
        </div>
        <p className="mt-4 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Press 0–{limit} · ←/→ select, Enter confirm (default 0) · Esc {n === null ? 'cancel' : 'back'}
        </p>
      </div>
    </div>
  )
}