import { useEffect, useRef, useState } from 'react'
import { SCORE_ENTRIES, SCORE_ENTRY_SHORT, type ScoreEntryMode } from '#/features/auth/lib/score-entry'
import { cn } from '#/lib/utils'
import type { OutMode, Visit } from '../lib/visit-input'
import { DartsEntry, DartsTargetEntry } from './darts-entry'
import { TotalEntry } from './total-entry'

interface Props {
  /** A user saját módja (a beállításaiból). */
  mode: ScoreEntryMode
  remaining: number
  outMode: OutMode
  lastVisit: number | null
  /** Hamis, ha pl. egy ablak van nyitva: ilyenkor a billentyűk nem nyitják meg a panelt. */
  enabled: boolean
  /** A mentés; ha hibát dob, a panel nyitva marad a beírt értékkel. */
  onSubmit: (v: Visit) => void | Promise<void>
}

const DIGIT_CODES = ['Digit1', 'Digit2', 'Digit3']

/**
 * A pontbeviteli felület. Alapból rejtett: egy szám vagy parancs-billentyű (total: r / f, nyilankénti: s / d / t)
 * leütésére jelenik meg, az első leütés már bekerül a mezőbe. Sikeres mentés után eltűnik, Esc-re is bezárul.
 * Nyitva lehet ideiglenesen módot váltani (Alt+1 / 2 / 3), ez a user beállítását nem módosítja.
 */
export function ScoreEntry({ mode, remaining, outMode, lastVisit, enabled, onSubmit }: Props) {
  const [open, setOpen] = useState(false)
  const [seed, setSeed] = useState<string | undefined>()
  const [view, setView] = useState<ScoreEntryMode | null>(null)
  const busy = useRef(false)
  const shown = view ?? mode

  const close = () => { setOpen(false); setSeed(undefined); setView(null) }

  useEffect(() => {
    if (!enabled) { close(); return }
    const onKey = (e: KeyboardEvent) => {
      if (open) {
        if (e.key === 'Escape') close()
        else if (e.altKey && !e.ctrlKey && !e.metaKey && DIGIT_CODES.includes(e.code)) {
          e.preventDefault()
          setSeed(undefined)
          setView(SCORE_ENTRIES[DIGIT_CODES.indexOf(e.code)] ?? null)
        }
        return
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const t = e.target as HTMLElement | null
      if (t?.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]')) return
      const k = e.key.toLowerCase()
      const commands = mode === 'TOTAL' ? ['r', 'f'] : ['s', 'd', 't']
      if (!/^\d$/.test(k) && !commands.includes(k)) return
      e.preventDefault()
      setSeed(k)
      setOpen(true)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [enabled, open, mode])

  if (!open) return null

  const submit = async (v: Visit) => {
    if (busy.current) return
    busy.current = true
    try {
      await onSubmit(v)
      close()
    } catch {
      // a hibát a hívó jelzi, a panel nyitva marad
    } finally {
      busy.current = false
    }
  }
  const common = { remaining, outMode, initial: seed, onSubmit: submit }

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[min(48rem,calc(100vw-2rem))] -translate-x-1/2 space-y-2">
      <div className="flex items-center justify-end gap-2">
        <span className="font-mono text-[10px] font-black uppercase tracking-wider text-foreground/70">This visit</span>
        <div role="radiogroup" aria-label="Entry mode for this visit" className="mt-box-sm flex bg-card">
          {SCORE_ENTRIES.map((m, i) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={shown === m}
              tabIndex={-1}
              title={`Alt+${i + 1}`}
              onClick={() => { setSeed(undefined); setView(m) }}
              className={cn(
                'px-3 py-1.5 font-mono text-[11px] font-black uppercase',
                i > 0 && 'border-l-2 border-[var(--mt-ink)]',
                shown === m ? 'bg-warning text-[#1F2937]' : 'bg-card text-foreground hover:bg-muted',
              )}
            >
              {SCORE_ENTRY_SHORT[m]}
            </button>
          ))}
        </div>
      </div>

      {shown === 'DARTS' ? (
        <DartsEntry key="DARTS" {...common} />
      ) : shown === 'DARTS_TARGETS' ? (
        <DartsTargetEntry key="DARTS_TARGETS" {...common} />
      ) : (
        <TotalEntry key="TOTAL" {...common} lastVisit={lastVisit} />
      )}
    </div>
  )
}