import { useEffect, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { cn } from '#/lib/utils'
import { possibleDarts, possibleDoubles } from '../lib/checkout'
import type { Finish, OutMode } from '../lib/visit-input'

interface Props {
  /** A kiszálló pontja (= a maradék a kör előtt). */
  total: number
  outMode: OutMode
  onConfirm: (finish: Finish) => void
  onCancel: () => void
}

const WORD: Record<OutMode, string> = { DOUBLE: 'at a double', MASTER: 'at a double or treble', STRAIGHT: 'at the finish' }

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
      <span className="flex">
        {Array.from({ length: value }, (_, i) => (
          <ArrowUpRight key={i} className="size-6" strokeWidth={3} />
        ))}
      </span>
      <span className="text-5xl font-black tabular-nums leading-none">{value}</span>
    </button>
  )
}

/**
 * Kiszállónál felugró ablak: hány nyíl ment el, és ebből hány a kiszállóra.
 * Számgombbal / 1–3 billentyűvel azonnal ment; a nyilakkal kijelölhető egy gomb, amit az Enter ment.
 */
export function CheckoutDialog({ total, outMode, onConfirm, onCancel }: Props) {
  const darts = possibleDarts(total, outMode)
  const [n, setN] = useState<number | null>(null)
  const [sel, setSel] = useState<number | null>(null)
  const options = n === null ? [] : possibleDoubles(total, n, outMode)
  const enabled = n === null ? darts : options

  const pickDarts = (v: number) => {
    if (!darts.includes(v)) return
    const opts = possibleDoubles(total, v, outMode)
    if (opts.length === 1) onConfirm({ dartsThrown: v, doubleAttempts: opts[0] })
    else {
      setN(v)
      setSel(null)
    }
  }
  const pickDoubles = (a: number) => {
    if (n !== null && options.includes(a)) onConfirm({ dartsThrown: n, doubleAttempts: a })
  }
  const pick = n === null ? pickDarts : pickDoubles

  useEffect(() => {
    ;(document.activeElement as HTMLElement | null)?.blur()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab') return
      // a háttérben lévő beviteli mező ne kapja meg a billentyűt
      e.preventDefault()
      e.stopPropagation()

      if (e.key === 'Escape') {
        if (n !== null) {
          setN(null)
          setSel(null)
        } else onCancel()
        return
      }
      if (e.key === 'Enter') {
        if (sel !== null && enabled.includes(sel)) pick(sel)
        return
      }
      const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0
      if (step !== 0 && enabled.length > 0) {
        const at = sel === null ? -1 : enabled.indexOf(sel)
        const next = at === -1 ? (step === 1 ? 0 : enabled.length - 1) : (at + step + enabled.length) % enabled.length
        setSel(enabled[next] ?? null)
        return
      }
      const v = Number(e.key)
      if (v >= 1 && v <= 3) pick(v)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, sel, total, outMode])

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-black/50 p-4" onClick={onCancel}>
      <div role="dialog" aria-label="Checkout" onClick={(e) => e.stopPropagation()} className="mt-box w-full max-w-md bg-card p-5 text-foreground">
        <p className="font-mono text-[11px] font-black uppercase tracking-widest text-muted-foreground">Checkout {total}</p>

        {darts.length === 0 ? (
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
            {darts[0] > 1 && <p className="mt-3 text-xs font-bold text-muted-foreground">{total} can't be thrown with fewer than {darts[0]} darts.</p>}
          </>
        ) : (
          <>
            <h2 className="mt-1 text-2xl font-black">How many of the {n} were {WORD[outMode]}?</h2>
            <div className="mt-4 flex gap-3">
              {Array.from({ length: n }, (_, i) => i + 1).map((v) => (
                <Choice key={v} value={v} disabled={!options.includes(v)} selected={sel === v} onPick={pickDoubles} onSelect={setSel} />
              ))}
            </div>
          </>
        )}

        <p className="mt-4 font-mono text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
          Press 1–3 · ←/→ select, Enter confirm · Esc {n !== null ? 'back' : 'cancel'}
        </p>
      </div>
    </div>
  )
}