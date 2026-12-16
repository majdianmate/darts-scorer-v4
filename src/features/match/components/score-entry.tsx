import { useEffect, useRef, useState } from 'react'
import { Keyboard, X } from 'lucide-react'
import { SCORE_ENTRIES, SCORE_ENTRY_SHORT, type ScoreEntryMode } from '../lib/score-entry'
import { cn } from '#/lib/utils'
import { maxFinishDarts } from '../lib/finish-hints'
import { MULT_VALUE, type DartEntry, type Finish, type OutMode, type Visit } from '../lib/visit-input'
import { CheckoutDialog, DoublesDialog } from './checkout-dialog'
import { BoardEntry } from './board-entry'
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
  /** Megkérdezi, hány nyilat dobtál a duplára (master outnál triplára), kiszállónál a nyilak számát is. Alapból be. */
  askCheckout?: boolean
  /** A mentés; ha hibát dob, a panel nyitva marad a beírt értékkel. */
  onSubmit: (v: Visit) => void | Promise<void>
}

/** A függő kérdés: kiszállónál (checkout), vagy nem kiszálló körnél, ha lehetett a kiszálló nyílra dobni (doubles). */
type Pending =
  | { kind: 'checkout'; visit: Visit; knownDarts: number | null }
  | { kind: 'doubles'; visit: Visit; max: number }

const DIGIT_CODES = ['Digit1', 'Digit2', 'Digit3', 'Digit4']

/** Hányadik nyílnál lett nulla a maradék (ismert nyilaknál), különben null. */
function dartsToFinish(darts: DartEntry[], remaining: number): number | null {
  let left = remaining
  for (const [i, d] of darts.entries()) {
    left -= d.value * MULT_VALUE[d.mult]
    if (left === 0) return i + 1
  }
  return null
}

/** A képernyő-billentyűzet magassága (px): ennyivel kell feljebb tenni a rögzített elemeket, hogy ne takarja el. */
function useKeyboardInset() {
  const [inset, setInset] = useState(0)
  useEffect(() => {
    const vv = window.visualViewport
    if (!vv) return
    const update = () => setInset(Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)))
    update()
    vv.addEventListener('resize', update)
    vv.addEventListener('scroll', update)
    return () => {
      vv.removeEventListener('resize', update)
      vv.removeEventListener('scroll', update)
    }
  }, [])
  return inset
}

/**
 * A pontbeviteli felület. Asztali gépen alapból rejtett: egy szám vagy parancs-billentyű (total: r, nyilankénti: s / d / t)
 * leütésére jelenik meg, az első leütés már bekerül a mezőbe. Telefonon (1024 px alatt) egy nagy "Enter score" gomb nyitja.
 * Sikeres mentés után eltűnik, Esc-re vagy az X gombra is bezárul.
 * Nyitva lehet ideiglenesen módot váltani (Alt+1 / 2 / 3 / 4 vagy a gombok), ez a user beállítását nem módosítja.
 *
 * Checkout-kérdések (ha be van kapcsolva; straight outnál sosem kérdez duplát):
 *  - kiszállónál: hány nyíl ment el (total módban) és ebből hány a duplára / triplára
 *  - nem kiszálló körnél: ha lehetett a kiszálló nyílra dobni, hány nyilat dobtál duplára / triplára
 *  - "dart + target" módban a célzásból számolódik, ott nem kérdez
 */
export function ScoreEntry({ mode, remaining, outMode, lastVisit, enabled, askCheckout = true, onSubmit }: Props) {
  const [open, setOpen] = useState(false)
  const [seed, setSeed] = useState<string | undefined>()
  const [view, setView] = useState<ScoreEntryMode | null>(null)
  const [pending, setPending] = useState<Pending | null>(null)
  const busy = useRef(false)
  const shown = view ?? mode
  const keyboard = useKeyboardInset()

  const close = () => { setOpen(false); setSeed(undefined); setView(null); setPending(null) }

  useEffect(() => {
    if (!enabled) { close(); return }
    const onKey = (e: KeyboardEvent) => {
      if (pending) return // a kérdés-ablak kezeli a billentyűket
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
      // Az Enter bármelyik módban megnyitja a panelt (így nyitva át lehet váltani Boardra is); egy fókuszált gombon / linken az Enter marad a sajátja
      if (k === 'enter' && t?.closest('button, a, summary')) return
      const commands = mode === 'TOTAL' ? ['r', 'enter'] : mode === 'BOARD' ? ['b', 'enter'] : ['s', 'd', 't', 'enter']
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
      close()
    } catch {
      // a hibát a hívó jelzi, a panel nyitva marad
      setPending(null)
    } finally {
      busy.current = false
    }
  }

  const submit = async (v: Visit) => {
    if (askCheckout && !v.force) {
      const aimed = v.darts?.some((d) => d.aimMult) ?? false
      if (v.score === remaining && remaining > 0) {
        // Kiszálló: straight outnál csak a nyilak száma kell (és csak ha nem ismerjük), egyébként a duplára / triplára dobottak is
        if (outMode === 'STRAIGHT') {
          if (!v.darts) {
            setPending({ kind: 'checkout', visit: v, knownDarts: null })
            return
          }
        } else if (!aimed) {
          setPending({ kind: 'checkout', visit: v, knownDarts: v.darts ? dartsToFinish(v.darts, remaining) : null })
          return
        }
      } else if (outMode !== 'STRAIGHT' && !aimed) {
        // Nem kiszálló kör: csak akkor kérdezünk, ha ki lehetett szállni, és lehetett a kiszálló nyílra dobni
        const max = maxFinishDarts(remaining, v.score, outMode)
        if (max > 0) {
          setPending({ kind: 'doubles', visit: v, max })
          return
        }
      }
    }
    await send(v)
  }
  const common = { remaining, outMode, initial: seed, onSubmit: submit }

  return (
    <>
      {/* Telefonon / tableten nincs billentyű: ez a gomb nyitja a panelt */}
      {!open && !pending && enabled && (
        <button
          type="button"
          onClick={() => { setSeed(undefined); setOpen(true) }}
          className={cn('mt-box mt-press fixed left-1/2 z-50 inline-flex -translate-x-1/2 items-center gap-2 bg-warning px-7 py-4 text-lg font-black uppercase text-[#1F2937]', mode !== 'BOARD' && 'lg:hidden')}
          style={{ bottom: `calc(1rem + ${keyboard}px)` }}
        >
          <Keyboard className="size-5" strokeWidth={3} /> Enter score
        </button>
      )}

      {open && (
        <div
          className={cn('fixed left-1/2 z-50 -translate-x-1/2 space-y-2', shown === 'BOARD' ? 'w-[min(68rem,calc(100vw-1rem))] sm:w-[min(68rem,calc(100vw-2rem))]' : 'w-[min(48rem,calc(100vw-1rem))] sm:w-[min(48rem,calc(100vw-2rem))]')}
          style={{ bottom: `calc(1rem + ${keyboard}px)` }}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="mt-box-sm mt-press grid size-10 place-items-center bg-card text-foreground"
            >
              <X className="size-5" strokeWidth={3} />
            </button>
            <div className="flex items-center gap-2">
              <span className="hidden font-mono text-[10px] font-black uppercase tracking-wider text-foreground/70 sm:inline">This visit</span>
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
                      'px-3 py-2 font-mono text-[11px] font-black uppercase',
                      i > 0 && 'border-l-2 border-[var(--mt-ink)]',
                      shown === m ? 'bg-warning text-[#1F2937]' : 'bg-card text-foreground hover:bg-muted',
                    )}
                  >
                    {SCORE_ENTRY_SHORT[m]}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {shown === 'DARTS' ? (
            <DartsEntry key="DARTS" {...common} />
          ) : shown === 'BOARD' ? (
            <BoardEntry key="BOARD" {...common} />
          ) : shown === 'DARTS_TARGETS' ? (
            <DartsTargetEntry key="DARTS_TARGETS" {...common} />
          ) : (
            <TotalEntry key="TOTAL" {...common} lastVisit={lastVisit} />
          )}
        </div>
      )}

      {pending?.kind === 'checkout' && (
        <CheckoutDialog
          total={remaining}
          outMode={outMode}
          knownDarts={pending.knownDarts}
          askDoubles={outMode !== 'STRAIGHT'}
          onCancel={() => setPending(null)}
          onConfirm={(finish) => {
            const v = pending.visit
            setPending(null)
            void send(v, finish)
          }}
        />
      )}

      {pending?.kind === 'doubles' && (
        <DoublesDialog
          remaining={remaining}
          outMode={outMode}
          max={pending.max}
          onCancel={() => setPending(null)}
          onConfirm={(doubleAttempts) => {
            const v = pending.visit
            setPending(null)
            void send(v, { doubleAttempts })
          }}
        />
      )}
    </>
  )
}