import { useEffect, useRef, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { onColor } from '#/features/clubs/lib/colors'
import { getItem } from '../../lib/catalog'
import type { VictoryFxSpec } from '../../lib/item-fx'
import { VICTORY_FX_MS, VICTORY_FX_REDUCED_MS, type VictoryFxId } from '../../lib/victory-fx'
import './victory-fx.css'

interface Props {
  /** A `victoryFx` tétel id-ja. */
  fxId: VictoryFxId
  /** A nyertes (csapat) neve. */
  title: string
  subtitle?: string
  /** A nyertes csapat színe (a bélyeg és a konfetti színe). */
  color: string
  onDone: () => void
  /** Koppintásra / gombnyomásra bezárható (az előnézetnél igen, a meccs végén nem). */
  skippable?: boolean
}

/** A meccs végi victory effekt: teljes képernyős, magától eltűnik (`onDone`). A keret csak az időzítést és a gyökeret adja; a jelenetet (a nevet is) a tétel rajzolja (`items/victory-fx/`, `fx.Scene`). Mozgáscsökkentésnél a jelenet csak a feliratot mutatja. */
export function VictoryOverlay({ fxId, ...rest }: Props) {
  const spec = getItem(fxId)?.fx as VictoryFxSpec | undefined
  return spec ? <Victory spec={spec} {...rest} /> : null
}

function Victory({ spec, title, subtitle, color, onDone, skippable = false }: Omit<Props, 'fxId'> & { spec: VictoryFxSpec }) {
  const done = useRef(onDone)
  done.current = onDone
  const reduced =
    typeof window !== 'undefined' &&
    (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.reduceMotion === 'true')
  const ms = reduced ? VICTORY_FX_REDUCED_MS : VICTORY_FX_MS

  useEffect(() => {
    const t = setTimeout(() => done.current(), ms)
    return () => clearTimeout(t)
  }, [ms])

  useEffect(() => {
    if (!skippable) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') done.current() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [skippable])

  const stampColor = spec.stamp ?? color
  const vars = { '--vf-ms': `${ms}ms`, '--vf-c': stampColor, '--vf-on': onColor(stampColor), '--vf-delay': `${spec.delay}ms` } as CSSProperties

  // A body-ra portolva: egy transzformált szülő (pl. a döntött kártya) nem vághatja le a teljes képernyős réteget
  return createPortal(
    <div
      role="status"
      aria-label={`${title} wins`}
      className={`vf-root ${spec.rootClass ?? ''} ${reduced ? 'vf-static' : ''}`}
      style={vars}
      onClick={skippable ? () => done.current() : undefined}
    >
      <style>{spec.css}</style>
      <spec.Scene title={title} subtitle={subtitle} color={color} reduced={reduced} />
    </div>,
    document.body,
  )
}
