import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { ChevronLeft, Repeat, Undo2, X } from 'lucide-react'
import { Dartboard } from '#/features/match/components/dartboard'
import '../training.css'
import {
  aimAt,
  aimLabel,
  DEFAULT_AIMS,
  hitAt,
  hitLabel,
  makeHit,
  snapAim,
} from '#/features/match/lib/board'
import type { AimTarget, BoardAim, BoardDart } from '#/features/match/lib/board'
import { cn } from '#/lib/utils'
import {
  useFinishSession,
  useSaveRound,
  useUndoRound,
} from '../hooks/use-training'
import {
  canSubmitRound,
  fmtDuration,
  nextRound,
  pushRecentTarget,
  sameTarget,
  targetsOf,
} from '../lib/training'
import type {
  Landing,
  TrainingDart,
  TrainingMode,
  TrainingSession,
} from '../lib/training'
import { labelCls } from './stat-tile'
import { SummaryPanel } from './summary-panel'
import { TrDialog } from './tr-dialog'
import {
  loadRecentTargets,
  saveRecentTargets,
  TargetPicker,
} from './target-picker'

interface Slot {
  aim: BoardAim | null
  landing: Landing | null
  createdAt: number
}

/** Egy edzés élő képernyője: tábla balra, vezérlők jobbra. A kör csak a szerver visszaigazolása után számít mentettnek. */
export function SessionView({
  mode,
  resume,
}: {
  mode: TrainingMode
  resume: TrainingSession | null
}) {
  const navigate = useNavigate()
  const save = useSaveRound()
  const undo = useUndoRound()
  const finish = useFinishSession()

  const [sessionId] = useState(() => resume?.id ?? crypto.randomUUID())
  const [startedAt] = useState(() => resume?.startedAt ?? Date.now())
  const [saved, setSaved] = useState<TrainingDart[]>(() => resume?.darts ?? [])
  const [draft, setDraft] = useState<Slot[]>([])
  const [target, setTarget] = useState<AimTarget | null>(() => {
    const t = resume?.darts.at(-1)?.target
    return mode === 'TARGET' && t ? { ring: t.ring, number: t.number } : null
  })
  const [changing, setChanging] = useState(false)
  const [recent, setRecent] = useState<AimTarget[]>([])
  const [picker, setPicker] = useState<{
    x: number
    y: number
    number: number
  } | null>(null)
  const [confirmFinish, setConfirmFinish] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    setRecent(loadRecentTargets())
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])

  const round = nextRound(saved)
  const complete = draft.filter((s) => s.landing !== null)
  const last = draft.at(-1)
  const pendingAim =
    mode === 'FREE' &&
    last !== undefined &&
    last.aim !== null &&
    last.landing === null
  const full = complete.length === 3
  const needTarget = mode === 'TARGET' && (target === null || changing)
  const aiming = mode === 'FREE' && !pendingAim && draft.length < 3
  const busy = save.isPending || undo.isPending || finish.isPending

  const lastAim: BoardAim | null = useMemo(() => {
    const d = draft.at(-1)?.aim
    if (d) return d
    const s = saved.at(-1)
    return s ? s.aim : null
  }, [draft, saved])

  const addLanding = (l: Landing) => {
    if (busy) return
    setError(null)
    const createdAt = Date.now()
    setDraft((cur) => {
      if (mode === 'TARGET') {
        if (!target || cur.length >= 3) return cur
        return [...cur, { aim: aimAt(target), landing: l, createdAt }]
      }
      const lastSlot = cur.at(-1)
      if (lastSlot && lastSlot.aim && !lastSlot.landing)
        return [...cur.slice(0, -1), { ...lastSlot, landing: l, createdAt }]
      return cur
    })
  }
  const setAim = (a: BoardAim) => {
    if (busy || mode !== 'FREE') return
    setError(null)
    setDraft((cur) =>
      cur.length >= 3 && cur.at(-1)?.landing
        ? cur
        : [...cur, { aim: a, landing: null, createdAt: Date.now() }],
    )
  }

  const tap = (x: number, y: number) => {
    if (needTarget || full) return
    if (aiming) setAim(snapAim(x, y))
    else addLanding({ ...hitAt(x, y), x, y })
  }
  const longPress = (x: number, y: number) => {
    if (needTarget || full) return
    const h = hitAt(x, y)
    if (h.number === null) return
    setPicker({ x, y, number: h.number })
  }
  const pickRing = (ring: 'S' | 'D' | 'T') => {
    if (!picker) return
    if (aiming) setAim(aimAt({ ring, number: picker.number }))
    else
      addLanding({ ...makeHit(ring, picker.number), x: picker.x, y: picker.y })
    setPicker(null)
  }

  const undoDart = () => {
    if (busy) return
    setError(null)
    setDraft((cur) => {
      const l = cur.at(-1)
      if (!l) return cur
      if (l.landing && mode === 'FREE')
        return [...cur.slice(0, -1), { ...l, landing: null }]
      return cur.slice(0, -1)
    })
  }
  const undoRound = () => {
    const lastRound = saved.at(-1)?.round
    if (lastRound === undefined || busy) return
    setError(null)
    undo.mutate(
      { sessionId, round: lastRound },
      {
        onSuccess: () =>
          setSaved((cur) => cur.filter((d) => d.round !== lastRound)),
        onError: (e) => setError(e.message),
      },
    )
  }

  const submit = (partial = false) => {
    if (busy || !canSubmitRound(complete.length, partial)) return
    setError(null)
    const darts = complete.map((s, i) => {
      const a = s.aim
      const l = s.landing
      if (!a || !l) throw new Error('incomplete slot')
      return {
        dartIndex: i,
        ...(mode === 'TARGET' && target
          ? { target: { ring: target.ring, number: target.number } }
          : {}),
        aim: a,
        landing: l,
        createdAt: s.createdAt,
      }
    })
    save.mutate(
      { sessionId, mode, startedAt, round, darts },
      {
        onSuccess: (r) => {
          setSaved((cur) => [
            ...cur.filter((d) => d.round !== round),
            ...r.darts,
          ])
          setDraft([])
          setPicker(null)
        },
        onError: (e) => setError(e.message),
      },
    )
  }

  const startTarget = (t: AimTarget) => {
    setTarget(t)
    setChanging(false)
    const next = pushRecentTarget(recent, t)
    setRecent(next)
    saveRecentTargets(next)
  }

  const finishNow = () => {
    if (saved.length === 0) {
      void navigate({ to: '/training' })
      return
    }
    finish.mutate(sessionId, {
      onSuccess: (r) =>
        void navigate(
          r.deleted
            ? { to: '/training' }
            : {
                to: '/training/sessions/$sessionId',
                params: { sessionId },
                search: { done: 1 },
              },
        ),
      onError: (e) => setError(e.message),
    })
  }

  // Billentyűk: Enter = kör mentése · Backspace = nyíl visszavonása · Esc = befejezés
  const handlers = useRef({
    submit,
    undoDart,
    confirm: () => setConfirmFinish(true),
  })
  handlers.current = {
    submit: () => submit(false),
    undoDart,
    confirm: () => setConfirmFinish(true),
  }
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as Element | null
      if (el?.closest('button, input, textarea, select, [role="dialog"]'))
        return
      if (e.key === 'Enter' && !el?.closest('svg')) handlers.current.submit()
      else if (e.key === 'Backspace') handlers.current.undoDart()
      else if (e.key === 'Escape') handlers.current.confirm()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const boardDarts: (BoardDart | null)[] = [0, 1, 2].map((i) => {
    const l = draft.at(i)?.landing
    return l
      ? { ring: l.ring, number: l.number, value: l.value, x: l.x, y: l.y }
      : null
  })
  const boardAims: (BoardAim | null)[] = [0, 1, 2].map(
    (i) => draft.at(i)?.aim ?? null,
  )
  const slotLabels = [0, 1, 2]
  const currentIdx = Math.min(2, complete.length)
  const hintText = needTarget
    ? 'Pick a target to start'
    : full
      ? 'Round complete: submit it'
      : aiming
        ? 'Tap your target'
        : `Dart ${draft.length}: tap where it landed`
  const clearFrom = (i: number) => {
    if (busy) return
    setError(null)
    setDraft((cur) => cur.slice(0, i))
  }

  return (
    <div className="tr-root">
      <main className="mx-auto max-w-6xl space-y-3 p-3 sm:p-5">
        <header className="brut flex flex-wrap items-center gap-x-3 gap-y-2 bg-card px-3 py-2">
          <button
            type="button"
            onClick={() =>
              saved.length === 0 && draft.length === 0
                ? void navigate({ to: '/training' })
                : setConfirmFinish(true)
            }
            className={cn(
              labelCls,
              'flex items-center gap-0.5 hover:underline',
            )}
          >
            <ChevronLeft className="h-3.5 w-3.5" /> Training
          </button>
          <span
            className={cn(
              'stamp text-on-accent',
              mode === 'FREE' ? 'bg-turquoise' : 'bg-orange',
            )}
          >
            {mode === 'FREE' ? 'Free throwing' : 'Target practice'}
          </span>
          <span className="ml-auto flex items-center gap-3">
            <span
              role="timer"
              aria-label="Session time"
              className="num text-lg"
            >
              {fmtDuration(Math.max(0, now - startedAt))}
            </span>
            <span className="display text-lg" data-testid="round-counter">
              Round {round}
            </span>
            <button
              type="button"
              onClick={() => setConfirmFinish(true)}
              className={cn(labelCls, 'brut-sm press h-9 bg-card px-2.5')}
            >
              Finish session
            </button>
          </span>
        </header>

        <div
          className="grid items-start gap-4 md:grid-cols-[minmax(0,420px)_minmax(0,1fr)]"
          aria-busy={busy}
        >
          <div className="mx-auto w-full max-w-[420px] space-y-2">
            <p
              role="status"
              data-testid="hint"
              className={cn(
                'brut-flat px-2.5 py-1.5 font-mono text-xs font-bold uppercase tracking-wider',
                aiming && !needTarget
                  ? 'bg-turquoise text-on-accent'
                  : 'bg-card',
              )}
            >
              {hintText}
            </p>
            <Dartboard
              darts={boardDarts}
              aims={boardAims}
              aiming={aiming}
              disabled={needTarget || full || busy}
              highlight={mode === 'TARGET' && !needTarget ? target : null}
              onTap={tap}
              onLongPress={longPress}
            />
            {picker ? (
              <div
                className="brut-sm flex items-center gap-2 bg-card p-2"
                role="group"
                aria-label={`Ring for ${picker.number}`}
              >
                <span className={cn(labelCls, 'flex-1')}>
                  Segment {picker.number}
                </span>
                {(['S', 'D', 'T'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => pickRing(r)}
                    className="num brut-flat press h-9 bg-secondary px-2.5 text-sm"
                  >
                    {r === 'S' ? 'Single' : r === 'D' ? 'Double' : 'Treble'}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setPicker(null)}
                  className="brut-flat press h-9 bg-card px-2.5"
                >
                  ✕
                </button>
              </div>
            ) : null}
            <p
              className={cn(labelCls, 'hidden text-muted-foreground lg:block')}
            >
              Enter submits · Backspace undoes · Esc finishes · Hold a dart to
              change its ring
            </p>
          </div>

          {needTarget ? (
            <TargetPicker
              initial={target}
              recent={recent}
              onStart={startTarget}
              onCancel={changing ? () => setChanging(false) : undefined}
            />
          ) : (
            <div className="flex min-w-0 flex-col gap-3">
              {mode === 'FREE' ? (
                <div className="brut-sm space-y-2 bg-card p-2">
                  <p className={labelCls}>
                    {aiming
                      ? `Dart ${currentIdx + 1} target: tap the board or pick one`
                      : pendingAim && last.aim
                        ? `Dart ${currentIdx + 1} target: ${aimLabel(last.aim)}`
                        : 'Round complete'}
                  </p>
                  <div
                    className="flex flex-wrap gap-1.5"
                    role="group"
                    aria-label="Quick aims"
                  >
                    {DEFAULT_AIMS.map((a) => (
                      <button
                        key={aimLabel(a)}
                        type="button"
                        disabled={!aiming || busy}
                        onClick={() => setAim(aimAt(a))}
                        className="num brut-flat press h-9 bg-secondary px-2.5 text-sm shadow-[2px_2px_0_0_var(--ink)] disabled:opacity-50"
                      >
                        {aimLabel(a)}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      disabled={!aiming || !lastAim || busy}
                      onClick={() => lastAim && setAim(lastAim)}
                      className={cn(
                        labelCls,
                        'brut-flat press flex h-9 items-center gap-1.5 bg-card px-2 disabled:opacity-50',
                      )}
                    >
                      <Repeat className="h-3.5 w-3.5" /> Same as last
                    </button>
                    <button
                      type="button"
                      disabled={!pendingAim || busy}
                      onClick={undoDart}
                      className={cn(
                        labelCls,
                        'brut-flat press h-9 bg-card px-2 disabled:opacity-50',
                      )}
                    >
                      Change aim
                    </button>
                  </div>
                </div>
              ) : null}

              <div className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-2">
                {slotLabels.map((i) => {
                  const s = draft.at(i)
                  const active = i === currentIdx && !full
                  const aimShown =
                    s?.aim ??
                    (mode === 'TARGET' && target ? aimAt(target) : null)
                  const dot = [
                    'var(--orange)',
                    'var(--turquoise)',
                    'var(--team-pink)',
                  ][i]
                  return (
                    <div key={i} className="relative">
                      <div
                        role="group"
                        aria-label={`Dart ${i + 1}: ${s?.landing ? hitLabel(s.landing) : 'empty'}, aim ${aimShown ? aimLabel(aimShown) : 'none'}`}
                        className={cn(
                          'brut-sm flex h-full min-h-20 w-full flex-col items-start justify-center px-2 py-1',
                          active ? 'bg-orange text-on-accent' : 'bg-card',
                        )}
                      >
                        <span
                          className={cn(labelCls, 'flex items-center gap-1')}
                        >
                          <span
                            className="h-2.5 w-2.5 rounded-full border border-ink"
                            aria-hidden="true"
                            style={{ background: dot }}
                          />
                          {i + 1}
                        </span>
                        <span className="num text-xl leading-tight">
                          {s?.landing ? hitLabel(s.landing) : '—'}
                        </span>
                        <span className="font-mono text-[0.6rem] font-bold">
                          {s?.landing ? `= ${s.landing.value}` : '\u00a0'}
                        </span>
                        <span className={cn(labelCls, 'truncate')}>
                          Aim: {aimShown ? aimLabel(aimShown) : '—'}
                        </span>
                      </div>
                      {s?.landing ? (
                        <button
                          type="button"
                          aria-label={`Clear dart ${i + 1}`}
                          onClick={() => clearFrom(i)}
                          className="brut-flat absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center bg-card text-card-foreground"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      ) : null}
                    </div>
                  )
                })}
              </div>

              <div className="sticky bottom-0 z-20 -mx-3 border-t-2 border-ink bg-background p-3 md:static md:mx-0 md:border-0 md:bg-transparent md:p-0">
                <button
                  type="button"
                  disabled={!full || busy}
                  onClick={() => submit(false)}
                  className="display brut-sm press h-14 w-full bg-orange text-lg text-on-accent disabled:opacity-50"
                >
                  {save.isPending
                    ? 'Saving…'
                    : error && full
                      ? 'Retry'
                      : 'Submit round'}
                </button>
              </div>
              {complete.length > 0 && !full ? (
                <button
                  type="button"
                  disabled={busy || pendingAim}
                  onClick={() => submit(true)}
                  className={cn(
                    labelCls,
                    'self-start underline underline-offset-2 disabled:opacity-50',
                  )}
                >
                  Submit partial round ({complete.length}{' '}
                  {complete.length === 1 ? 'dart' : 'darts'})
                </button>
              ) : null}
              {error ? (
                <p
                  role="alert"
                  className="brut-flat bg-destructive px-2.5 py-2 text-sm font-bold text-white"
                >
                  {error}
                </p>
              ) : null}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={draft.length === 0 || busy}
                  onClick={undoDart}
                  className={cn(
                    labelCls,
                    'brut-sm press flex h-11 items-center justify-center gap-1.5 bg-card disabled:opacity-50',
                  )}
                >
                  <Undo2 className="h-3.5 w-3.5" /> Undo dart
                </button>
                <button
                  type="button"
                  disabled={draft.length > 0 || saved.length === 0 || busy}
                  onClick={undoRound}
                  className={cn(
                    labelCls,
                    'brut-sm press h-11 bg-card disabled:opacity-50',
                  )}
                >
                  Undo last round
                </button>
              </div>
              {mode === 'TARGET' && target && draft.length === 0 ? (
                <button
                  type="button"
                  onClick={() => setChanging(true)}
                  className={cn(
                    labelCls,
                    'self-start underline underline-offset-2 text-muted-foreground',
                  )}
                >
                  Change target ({aimLabel(target)})
                </button>
              ) : null}

              <SummaryPanel
                title="This session"
                darts={saved}
                targets={
                  mode === 'TARGET'
                    ? targetsOf(saved).concat(
                        target &&
                          !targetsOf(saved).some((t) => sameTarget(t, target))
                          ? [target]
                          : [],
                      )
                    : []
                }
              />
            </div>
          )}
        </div>
      </main>

      {confirmFinish ? (
        <TrDialog
          title="Finish session?"
          onClose={() => setConfirmFinish(false)}
          description={
            saved.length === 0
              ? 'No rounds were saved yet, so nothing will be added to your model.'
              : `${saved.length} darts in ${new Set(saved.map((d) => d.round)).size} rounds are saved and added to your model. You'll see the full report next.`
          }
        >
          {complete.length > 0 ? (
            <p className="brut-flat bg-orange px-2.5 py-2 text-sm font-bold text-on-accent">
              {complete.length} unsubmitted dart(s) in the current round will be
              discarded.
            </p>
          ) : null}
          {error ? (
            <p className="text-sm font-bold text-destructive">{error}</p>
          ) : null}
          <div className="grid flex-col-reverse gap-2 sm:flex sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setConfirmFinish(false)}
              className={cn(labelCls, 'brut-sm press h-11 bg-card px-4')}
            >
              Keep going
            </button>
            <button
              type="button"
              disabled={finish.isPending}
              onClick={finishNow}
              className="display brut-sm press h-11 bg-orange px-4 text-on-accent disabled:opacity-50"
            >
              {finish.isPending ? 'Saving…' : 'Save & close'}
            </button>
          </div>
        </TrDialog>
      ) : null}
    </div>
  )
}
