import { useEffect, useState } from 'react'
import { Repeat, Undo2, X } from 'lucide-react'
import { cn } from '#/lib/utils'
import {
  aimAt,
  aimLabel,
  DEFAULT_AIMS,
  hitAt,
  hitLabel,
  makeHit,
  pushRecentAims,
  snapAim,
  toValueMult,
} from '../lib/board'
import type { AimTarget, BoardAim, BoardDart } from '../lib/board'
import { checkDarts } from '../lib/visit-input'
import type { Check, OutMode, Visit } from '../lib/visit-input'
import { DART_COLORS, Dartboard } from './dartboard'
import { EnterButton, EntryPanel, KeyCap, Message, Tile } from './entry-parts'

interface Props {
  remaining: number
  outMode: OutMode
  /** Az első leütés (itt nincs szerepe: a tábla egérrel / érintéssel megy). */
  initial?: string
  onSubmit: (v: Visit) => void
}

type Slots = (BoardDart | null)[]
type Aims = (BoardAim | null)[]
const EMPTY: Slots = [null, null, null]
const NO_AIMS: Aims = [null, null, null]
const KEY_AIM = 'darts.board.trackAim'
const KEY_RECENT = 'darts.board.recentAims'
const label = 'font-mono text-[10px] font-black uppercase tracking-wider'

/** A böngésző-tárolás elérhetetlen is lehet (privát mód): ilyenkor csak az alapértékek élnek. */
function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function writeJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* nem fontos */
  }
}

const first = <T,>(
  xs: readonly T[],
  pred: (x: T, i: number) => boolean,
): number => xs.findIndex(pred)

/**
 * Darts tábla bevitel: a nyilakat a táblára kattintva adod meg, a táblán KÍVÜLI kattintás mellé dobás (0).
 * Opcionális célzás ("Track what I aimed at"): nyilanként először a célt, aztán a találatot kattintod, majd jön a következő nyíl.
 * A hely (x, y) is elmentődik (tábla-sugár egységben), a pontszámot a rendszer ebből számolja.
 */
export function BoardEntry({ remaining, outMode, onSubmit }: Props) {
  const [slots, setSlots] = useState<Slots>(EMPTY)
  const [aims, setAims] = useState<Aims>(NO_AIMS)
  const [noAim, setNoAim] = useState<boolean[]>([false, false, false])
  const [sel, setSel] = useState(0)
  const [reaim, setReaim] = useState(false)
  const [trackAim, setTrackAim] = useState(() => readJson(KEY_AIM, false))
  const [recent] = useState<AimTarget[]>(() =>
    readJson(KEY_RECENT, DEFAULT_AIMS),
  )
  const [picker, setPicker] = useState<{
    x: number
    y: number
    number: number
  } | null>(null)

  const aimStep =
    trackAim && ((!aims[sel] && !slots[sel] && !noAim[sel]) || reaim)
  const prevAim = sel > 0 ? aims[sel - 1] : null

  const check: Check = (() => {
    const last = slots.reduce((acc, s, i) => (s ? i : acc), -1)
    if (last < 0) return { state: 'empty' }
    const gap = first(slots, (s, i) => !s && i < last)
    if (gap >= 0)
      return { state: 'error', message: `Dart ${gap + 1} is missing` }
    const cells = slots.map((s) => {
      if (!s) return { text: '', mult: 'S' as const }
      const vm = toValueMult(s)
      return { text: String(vm.value), mult: vm.mult }
    })
    const aimCells = trackAim
      ? aims.map((a) => {
          if (!a) return { text: '', mult: 'S' as const }
          const vm = toValueMult(a)
          return { text: String(vm.value), mult: vm.mult }
        })
      : null
    return checkDarts(cells, aimCells, remaining, outMode)
  })()
  const total = slots.reduce((s, d) => s + (d?.value ?? 0), 0)

  const select = (i: number) => {
    setSel(i)
    setReaim(false)
  }
  const place = (i: number, dart: BoardDart) => {
    const next = slots.map((s, j) => (j === i ? dart : s))
    setSlots(next)
    setReaim(false)
    const after = first(next, (s, j) => !s && j > i)
    const empty = after >= 0 ? after : first(next, (s) => !s)
    setSel(empty >= 0 ? empty : i)
  }
  const setAim = (i: number, aim: BoardAim) => {
    setAims((a) => a.map((v, j) => (j === i ? aim : v)))
    setNoAim((n) => n.map((v, j) => (j === i ? false : v)))
    setReaim(false)
  }
  const clearSlot = (i: number) => {
    setSlots((s) => s.map((v, j) => (j === i ? null : v)))
    setAims((a) => a.map((v, j) => (j === i ? null : v)))
    setNoAim((n) => n.map((v, j) => (j === i ? false : v)))
    setSel(i)
    setReaim(false)
  }
  const undo = () => {
    const last = slots.reduce((acc, s, i) => (s || aims[i] ? i : acc), -1)
    if (last >= 0) clearSlot(last)
  }
  const clearAll = () => {
    setSlots(EMPTY)
    setAims(NO_AIMS)
    setNoAim([false, false, false])
    setSel(0)
    setReaim(false)
    setPicker(null)
  }

  const tap = (x: number, y: number) => {
    setPicker(null)
    if (aimStep) setAim(sel, snapAim(x, y))
    else place(sel, { ...hitAt(x, y), x, y })
  }
  const longPress = (x: number, y: number) => {
    const h = hitAt(x, y)
    if (h.number === null) return
    setPicker({ x, y, number: h.number })
  }
  const pickRing = (ring: 'S' | 'D' | 'T') => {
    if (!picker) return
    if (aimStep) setAim(sel, aimAt({ ring, number: picker.number }))
    else
      place(sel, { ...makeHit(ring, picker.number), x: picker.x, y: picker.y })
    setPicker(null)
  }
  const miss = () => {
    setPicker(null)
    place(sel, { ...makeHit('MISS', null), x: null, y: null })
  }
  const quickAim = (t: AimTarget) => setAim(sel, aimAt(t))

  const submit = () => {
    if (check.state !== 'ok') return
    const darts = check.visit.darts?.map((d, i) => {
      const s = slots[i]
      const a = aims[i]
      return {
        ...d,
        x: s?.x ?? null,
        y: s?.y ?? null,
        aimX: a?.x ?? null,
        aimY: a?.y ?? null,
      }
    })
    const used = aims.filter((a): a is BoardAim => !!a)
    if (used.length > 0) writeJson(KEY_RECENT, pushRecentAims(recent, used))
    onSubmit({ ...check.visit, darts: darts ?? null })
  }

  useEffect(() => {
    writeJson(KEY_AIM, trackAim)
  }, [trackAim])

  // Enter = mentés, Backspace = az utolsó nyíl törlése (ha nem a tábla fókuszált, ott az Enter a célkeresztet hagyja jóvá)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t?.closest('[data-board], input, textarea')) return
      if (e.key === 'Enter') {
        e.preventDefault()
        submit()
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        undo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const hint = aimStep
    ? 'Tap your target'
    : trackAim
      ? 'Now tap where it landed'
      : 'Tap where your dart landed'

  return (
    <EntryPanel
      title="Board"
      hints={
        <>
          <KeyCap>⌫</KeyCap>
          <span>Undo</span>
          <span className="ml-2">Esc = close</span>
        </>
      }
    >
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-2">
          <p className={cn(label, 'text-muted-foreground')}>{hint}</p>
          <Dartboard
            darts={slots}
            aims={trackAim ? aims : NO_AIMS}
            aiming={aimStep}
            dim={slots.every(Boolean)}
            onTap={tap}
            onLongPress={longPress}
            className="mx-auto"
            style={{ maxWidth: 'min(100%, max(18rem, calc(100vh - 17rem)))' }}
          />
          {picker && (
            <div
              className="mt-box-sm flex items-center gap-2 bg-card p-2"
              role="group"
              aria-label={`Ring for ${picker.number}`}
            >
              <span className={cn(label, 'flex-1')}>
                Segment {picker.number}
              </span>
              {(['S', 'D', 'T'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => pickRing(r)}
                  className="mt-box-sm mt-press h-9 w-12 bg-muted text-sm font-black"
                >
                  {r}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setPicker(null)}
                aria-label="Close"
                className="mt-box-sm mt-press grid size-9 place-items-center bg-card"
              >
                <X className="size-4" strokeWidth={3} />
              </button>
            </div>
          )}
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-2">
            {slots.map((d, i) => {
              const a = aims[i]
              const active = sel === i
              return (
                <div key={i} className="relative">
                  <button
                    type="button"
                    onClick={() => select(i)}
                    aria-pressed={active}
                    aria-label={`Dart ${i + 1}: ${d ? hitLabel(d) : 'empty'}`}
                    className={cn(
                      'mt-box-sm mt-press flex min-h-16 w-full flex-col items-start justify-center px-2 py-1 text-left',
                      active
                        ? 'bg-warning text-[#1F2937]'
                        : 'bg-card text-foreground',
                    )}
                  >
                    <span className={cn(label, 'flex items-center gap-1')}>
                      <span
                        className="size-2.5 rounded-full border border-[var(--mt-ink)]"
                        style={{ background: DART_COLORS[i] }}
                        aria-hidden
                      />
                      {i + 1}
                    </span>
                    <span className="text-xl font-black leading-tight tabular-nums">
                      {d ? hitLabel(d) : '—'}
                    </span>
                    {d && (
                      <span className="font-mono text-[10px] font-bold">
                        = {d.value}
                      </span>
                    )}
                    {trackAim && (
                      <span className={cn(label, 'truncate')}>
                        Aim: {a ? aimLabel(a) : noAim[i] ? 'none' : '—'}
                      </span>
                    )}
                  </button>
                  {(d || a) && (
                    <button
                      type="button"
                      onClick={() => clearSlot(i)}
                      aria-label={`Clear dart ${i + 1}`}
                      className="mt-box-sm absolute -right-1 -top-1 grid size-6 place-items-center bg-card text-foreground"
                    >
                      <X className="size-3" strokeWidth={3} />
                    </button>
                  )}
                </div>
              )
            })}
          </div>

          <div className="flex gap-2">
            <Tile
              label="Visit total"
              value={total}
              className="flex-1 py-2 [&>p:last-child]:text-3xl"
            />
          </div>

          <div className="mt-box-sm space-y-2 bg-card p-2">
            <button
              type="button"
              role="switch"
              aria-checked={trackAim}
              onClick={() => setTrackAim((v) => !v)}
              className="flex w-full items-center justify-between gap-3 text-left"
            >
              <span className={label}>Track what I aimed at</span>
              <span
                className={cn(
                  'relative h-6 w-11 shrink-0 border-2 border-[var(--mt-ink)]',
                  trackAim ? 'bg-warning' : 'bg-muted',
                )}
              >
                <span
                  className={cn(
                    'absolute top-0.5 size-4 border-2 border-[var(--mt-ink)] bg-card transition-all',
                    trackAim ? 'left-5' : 'left-0.5',
                  )}
                />
              </span>
            </button>
            {trackAim && (
              <div className="space-y-2">
                <div
                  className="flex flex-wrap gap-1.5"
                  role="group"
                  aria-label={`Quick aims for dart ${sel + 1}`}
                >
                  {recent.map((a) => (
                    <button
                      key={aimLabel(a)}
                      type="button"
                      onClick={() => quickAim(a)}
                      className={cn(
                        'mt-box-sm mt-press h-8 px-2 text-sm font-black tabular-nums',
                        aims[sel] && aimLabel(aims[sel]) === aimLabel(a)
                          ? 'bg-[#2DD4BF] text-[#1F2937]'
                          : 'bg-muted',
                      )}
                    >
                      {aimLabel(a)}
                    </button>
                  ))}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    disabled={!prevAim}
                    onClick={() => prevAim && quickAim(prevAim)}
                    className={cn(
                      label,
                      'mt-box-sm mt-press flex h-8 items-center gap-1.5 bg-card px-2',
                    )}
                  >
                    <Repeat className="size-3.5" aria-hidden /> Same as last
                  </button>
                  {aims[sel] ? (
                    <button
                      type="button"
                      onClick={() => {
                        setAims((a) => a.map((v, j) => (j === sel ? null : v)))
                        setReaim(true)
                      }}
                      className={cn(
                        label,
                        'mt-box-sm mt-press h-8 bg-card px-2',
                      )}
                    >
                      Change aim
                    </button>
                  ) : (
                    aimStep && (
                      <button
                        type="button"
                        onClick={() =>
                          setNoAim((n) =>
                            n.map((v, j) => (j === sel ? true : v)),
                          )
                        }
                        className={cn(
                          label,
                          'mt-box-sm mt-press h-8 bg-card px-2',
                        )}
                      >
                        No aim
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={miss}
            className="mt-box-sm mt-press h-11 w-full bg-muted text-base font-black uppercase"
          >
            Miss <span className="font-mono text-xs">· 0</span>
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={undo}
              className={cn(
                label,
                'mt-box-sm mt-press flex h-10 items-center justify-center gap-1.5 bg-card',
              )}
            >
              <Undo2 className="size-4" aria-hidden /> Undo dart
            </button>
            <button
              type="button"
              onClick={clearAll}
              className={cn(label, 'mt-box-sm mt-press h-10 bg-card')}
            >
              Clear visit
            </button>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <Message check={check} />
        </div>
        <EnterButton onClick={submit} />
      </div>
    </EntryPanel>
  )
}
