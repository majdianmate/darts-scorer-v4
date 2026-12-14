import { useEffect, useRef, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { getItem } from '../../lib/catalog'
import { ENTRANCE_MS, ENTRANCE_REDUCED_MS, type EntranceId } from '../../lib/entrance'
import type { EntranceFxSpec } from '../../lib/item-fx'
import './entrance.css'

interface Props {
  /** Az `entrance` tétel id-ja. */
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
 * A keret csak az időzítést és a gyökeret adja; a jelenetet (a nevet is) a tétel rajzolja (`items/entrance/`, `fx.Scene`). Mozgáscsökkentésnél a jelenet csak a feliratot mutatja.
 */
export function EntranceOverlay({ fxId, ...rest }: Props) {
  const spec = getItem(fxId)?.fx as EntranceFxSpec | undefined
  return spec ? <Entrance fxId={fxId} spec={spec} {...rest} /> : null
}

function Entrance({ fxId, spec, title, subtitle, color, onDone }: Props & { spec: EntranceFxSpec }) {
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
      <style>{spec.css}</style>
      <spec.Scene title={title} subtitle={subtitle} color={color} reduced={reduced} />
    </div>,
    document.body,
  )
}
