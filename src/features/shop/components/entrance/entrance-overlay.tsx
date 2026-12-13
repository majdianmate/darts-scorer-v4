import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { ENTRANCE_MS, ENTRANCE_REDUCED_MS, type EntranceId } from '../../lib/entrance'
import './entrance.css'

const rand = (a: number, b: number) => a + Math.random() * (b - a)

/** Crimson Walk-On: két ajtó nyílik szét, fénykévével és parázzsal; a név ezután vonul be. */
function CrimsonWalkOn() {
  const embers = useMemo(() => Array.from({ length: 40 }, () => ({ left: rand(0, 100), size: rand(4, 10), delay: rand(0.5, 1.9), dur: rand(1.5, 2.5), dx: rand(-8, 8) })), [])
  return (
    <>
      <span aria-hidden className="en-beam" />
      <span aria-hidden className="en-floor" />
      {embers.map((d, i) => (
        <span key={i} aria-hidden className="en-ember" style={{ left: `${d.left}%`, width: d.size, height: d.size, '--dur': `${d.dur}s`, '--delay': `${d.delay}s`, '--dx': `${d.dx}vw` } as CSSProperties} />
      ))}
      <span aria-hidden className="en-door l" />
      <span aria-hidden className="en-door r" />
    </>
  )
}

/** Spotlight Walk: egy fénykévé bevágódik a színpadra (balról a közép felé lendül), a padlón fénykör. */
function SpotlightWalk() {
  return (
    <>
      <span aria-hidden className="en-beam" />
      <span aria-hidden className="en-floor" />
    </>
  )
}

/** Board Slam: tábla-gyűrűk zoomolnak be, lökéshullám, a név lecsapódik és megrázza a képernyőt. */
function BoardSlam() {
  return (
    <>
      <span aria-hidden className="en-rings" />
      <span aria-hidden className="en-shock" />
    </>
  )
}

/** Neon Run: két neoncsík söpör végig a képernyőn, a név pedig villogva kapcsol be. */
function NeonRun() {
  return (
    <>
      <span aria-hidden className="en-scan" />
      <span aria-hidden className="en-neon a" />
      <span aria-hidden className="en-neon b" />
    </>
  )
}

interface Props {
  fxId: EntranceId
  /** A belépő játékos neve. */
  title: string
  /** Pl. a csapat neve. */
  subtitle?: string
  /** A csapat színe (a tábla szélén látszik). */
  color: string
  onDone: () => void
}

/**
 * A játékos belépője a meccs elején: teljes képernyős, magától eltűnik (`onDone`), kattintásra / Esc-re átugorható.
 * Mozgáscsökkentésnél csak egy statikus tábla látszik.
 */
export function EntranceOverlay({ fxId, title, subtitle, color, onDone }: Props) {
  const done = useRef(onDone)
  done.current = onDone
  const reduced =
    typeof window !== 'undefined' &&
    (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.reduceMotion === 'true')
  const ms = reduced ? ENTRANCE_REDUCED_MS : ENTRANCE_MS

  useEffect(() => {
    const t = setTimeout(() => done.current(), ms)
    return () => clearTimeout(t)
  }, [ms])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') done.current() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const vars = { '--en-ms': `${ms}ms`, '--en-team': color } as CSSProperties

  // A body-ra portolva: egy transzformált szülő nem vághatja le a teljes képernyős réteget
  return createPortal(
    <div
      role="status"
      aria-label={`${title} enters`}
      className={`en-root en-fx-${fxId} ${reduced ? 'en-static' : ''}`}
      style={vars}
      onClick={() => done.current()}
    >
      <div aria-hidden className="en-dim" />
      {!reduced && fxId === 'crimson-walk-on' && <CrimsonWalkOn />}
      {!reduced && fxId === 'spotlight-walk' && <SpotlightWalk />}
      {!reduced && fxId === 'board-slam' && <BoardSlam />}
      {!reduced && fxId === 'neon-run' && <NeonRun />}
      <div className="en-stage">
        <div className="en-plate">
          <div className="en-kicker">Enters the oche</div>
          <div className="cl-display en-title">{title}</div>
          {subtitle && <div className="en-sub">{subtitle}</div>}
        </div>
      </div>
    </div>,
    document.body,
  )
}