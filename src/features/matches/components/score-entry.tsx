import { useEffect, useRef, useState } from 'react'
import { SCORE_ENTRIES, SCORE_ENTRY_SHORT, type ScoreEntryMode } from '#/features/auth/lib/score-entry'
import { cn } from '#/lib/utils'
import type { Finish, OutMode, Visit } from '../lib/visit-input'
import { CheckoutDialog } from './checkout-dialog'
import { DartsEntry, DartsTargetEntry } from './darts-entry'
import { TotalEntry } from './total-entry'
import { VisitCelebration } from './visit-celebration'

interface Props {
  /** A user saját módja (a beállításaiból). */
  mode: ScoreEntryMode
  remaining: number
  outMode: OutMode
  lastVisit: number | null
  /** Hamis, ha pl. egy ablak van nyitva: ilyenkor a billentyűk nem nyitják meg a panelt. */
  enabled: boolean
  /** Kiszállónál (total módban) megkérdezi, hány nyilat dobtál és hányat a kiszállóra. Alapból be. */
  askCheckout?: boolean
  /** Mentés után teljes képernyős pontszám + konfetti. Alapból be. */
  celebrate?: boolean
  /** A mentés; ha hibát dob, a panel nyitva marad a beírt értékkel. */
  onSubmit: (v: Visit) => void | Promise<void>
}

const DIGIT_CODES = ['Digit1', 'Digit2', 'Digit3']

/**
 * A pontbeviteli felület. Alapból rejtett: egy szám vagy parancs-billentyű (total: r / f, nyilankénti: s / d / t)
 * leütésére jelenik meg, az első leütés már bekerül a mezőbe. Sikeres mentés után eltűnik, Esc-re is bezárul.
 * Nyitva lehet ideiglenesen módot váltani (Alt+1 / 2 / 3), ez a user beállítását nem módosítja.
 * Total módban kiszállónál (ha be van kapcsolva) felugrik a kiszálló-ablak; mentés után pedig a pontszám-animáció.
 */
export function ScoreEntry({ mode, remaining, outMode, lastVisit, enabled, askCheckout = true, celebrate = true, onSubmit }: Props) {
  const [open, setOpen] = useState(false)
  const [seed, setSeed] = useState<string | undefined>()
  const [view, setView] = useState<ScoreEntryMode | null>(null)
  const [pending, setPending] = useState<Visit | null>(null)
  const [burst, setBurst] = useState<{ id: number; score: number } | null>(null)
  const busy = useRef(false)
  const shown = view ?? mode

  const close = () => { setOpen(false); setSeed(undefined); setView(null); setPending(null) }

  useEffect(() => {
    if (!enabled) { close(); return }
    const onKey = (e: KeyboardEvent) => {
      if (pending) return // a kiszálló-ablak kezeli a billentyűket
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
  }, [enabled, open, mode, pending])

  const send = async (v: Visit, finish?: Finish) => {
    if (busy.current) return
    busy.current = true
    try {
      await onSubmit(finish ? { ...v, finish } : v)
      if (celebrate) setBurst({ id: Date.now(), score: v.score })
      close()
    } catch {
      // a hibát a hívó jelzi, a panel nyitva marad
      setPending(null)
    } finally {
      busy.current = false
    }
  }

  const submit = async (v: Visit) => {
    // Kiszálló ismert nyilak nélkül (total mód): előbb megkérdezzük a nyilakat
    if (askCheckout && v.score === remaining && remaining > 0 && !v.force && !v.darts) {
      setPending(v)
      return
    }
    await send(v)
  }
  const common = { remaining, outMode, initial: seed, onSubmit: submit }

  return (
    <>
      {burst && <VisitCelebration key={burst.id} score={burst.score} onDone={() => setBurst(null)} />}

      {open && (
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
      )}

      {pending && (
        <CheckoutDialog
          total={remaining}
          outMode={outMode}
          onCancel={() => setPending(null)}
          onConfirm={(finish) => {
            const v = pending
            setPending(null)
            void send(v, finish)
          }}
        />
      )}
    </>
  )
}