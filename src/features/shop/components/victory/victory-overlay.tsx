import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { Crown, Trophy } from 'lucide-react'
import { onColor } from '#/features/clubs/lib/colors'
import { VICTORY_FX_MS, VICTORY_FX_REDUCED_MS, type VictoryFxId } from '../../lib/victory-fx'
import './victory-fx.css'

interface FxProps { color: string }

const CONFETTI = ['#FFC857', '#FF5D5D', '#2DD4BF', '#7C5CFF', '#FF8FD1', '#7BE05B', '#FFFFFF']
const rand = (a: number, b: number) => a + Math.random() * (b - a)

/** Confetti Pop: konfetti-zápor a csapat színeivel. */
function ConfettiPop({ color }: FxProps) {
  const pieces = useMemo(
    () => Array.from({ length: 70 }, (_, i) => ({
      left: rand(0, 100), delay: rand(0, 0.7), dur: rand(1.3, 2.3), dx: rand(-15, 15), rot: rand(-720, 720), size: rand(7, 15),
      bg: i % 3 === 0 ? color : CONFETTI[i % CONFETTI.length]!, round: i % 4 === 0,
    })),
    [color],
  )
  return (
    <>
      {pieces.map((p, i) => (
        <span key={i} className="vf-piece" style={{ left: `${p.left}%`, width: p.size, height: p.round ? p.size : p.size * 0.5, background: p.bg, borderRadius: p.round ? '50%' : undefined, '--dur': `${p.dur}s`, '--delay': `${p.delay}s`, '--dx': `${p.dx}vw`, '--rot': `${p.rot}deg` } as CSSProperties} />
      ))}
    </>
  )
}

/** Champion Stand: reflektorok és egy dobogó, a győztes a tetején. */
function ChampionStand() {
  return (
    <>
      <span aria-hidden className="vf-beam l" />
      <span aria-hidden className="vf-beam r" />
      <div aria-hidden className="vf-podium">
        <span className="vf-step s2">2</span>
        <span className="vf-step s1">
          <Trophy className="vf-trophy" style={{ width: 'clamp(48px, 13vmin, 110px)', height: 'clamp(48px, 13vmin, 110px)' }} strokeWidth={2.5} fill="currentColor" />1
        </span>
        <span className="vf-step s3">3</span>
      </div>
    </>
  )
}

/** Golden Hour: arany fény, forgó sugarak, lebegő aranypor és egy lehulló korona. */
function GoldenHour() {
  const dust = useMemo(() => Array.from({ length: 38 }, () => ({ left: rand(0, 100), size: rand(3, 8), delay: rand(0, 1.6), dur: rand(1.6, 2.6), dx: rand(-8, 8) })), [])
  return (
    <>
      <span aria-hidden className="vf-rays" />
      <span aria-hidden className="vf-glow" />
      {dust.map((d, i) => (
        <span key={i} aria-hidden className="vf-dust" style={{ left: `${d.left}%`, width: d.size, height: d.size, '--dur': `${d.dur}s`, '--delay': `${d.delay}s`, '--dx': `${d.dx}vw` } as CSSProperties} />
      ))}
    </>
  )
}

/** Crimson Reign: vörös hullám, két keresztbe vágó penge és felszálló parázs. */
function CrimsonReign() {
  const embers = useMemo(() => Array.from({ length: 46 }, () => ({ left: rand(0, 100), size: rand(4, 10), delay: rand(0, 1.6), dur: rand(1.6, 2.8), dx: rand(-8, 8) })), [])
  return (
    <>
      <span aria-hidden className="vf-wash" />
      <span aria-hidden className="vf-slash a" />
      <span aria-hidden className="vf-slash b" />
      {embers.map((d, i) => (
        <span key={i} aria-hidden className="vf-ember" style={{ left: `${d.left}%`, width: d.size, height: d.size, '--dur': `${d.dur}s`, '--delay': `${d.delay}s`, '--dx': `${d.dx}vw` } as CSSProperties} />
      ))}
    </>
  )
}

const DARTS = [0, 60, 120, 180, 240, 300].map((a, i) => ({ a: a + 30, delay: 250 + i * 150 }))

/** Dart Storm: egy céltábla, a nyilak sorban belecsapódnak, a végén megremeg a kép és becsapódik a név. */
function DartStorm({ color }: FxProps) {
  return (
    <>
      <div aria-hidden className="vf-board">
        <i style={{ inset: '6%', border: '2.2vmin solid #16A34A', opacity: 0.85 }} />
        <i style={{ inset: '30%', border: '2.2vmin solid #DC2626', opacity: 0.85 }} />
        <i style={{ inset: '44%', background: '#16A34A' }} />
        <i style={{ inset: '47.5%', background: '#DC2626' }} />
      </div>
      {DARTS.map((d, i) => (
        <span key={i} aria-hidden className="vf-dart" style={{ '--a': `${d.a}deg`, '--r': '34vmin', '--delay': `${d.delay}ms` } as CSSProperties}>
          <svg viewBox="0 0 84 28">
            <line x1="2" y1="14" x2="46" y2="14" stroke="#0B1220" strokeWidth="2.5" />
            <rect x="20" y="10" width="18" height="8" rx="2" fill="#CBD5E1" stroke="#0B1220" strokeWidth="2" />
            <path d="M46 14 L82 2 L72 14 L82 26 Z" fill={i % 2 ? color : '#FACC15'} stroke="#0B1220" strokeWidth="2" strokeLinejoin="round" />
          </svg>
        </span>
      ))}
    </>
  )
}

const DELAY: Record<VictoryFxId, number> = { 'confetti-pop': 200, 'champion-stand': 900, 'golden-hour': 700, 'dart-storm': 1500, 'crimson-reign': 800 }

interface Props {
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

/** A meccs végi victory effekt: teljes képernyős, magától eltűnik (`onDone`). Mozgáscsökkentésnél csak egy statikus felirat látszik. */
export function VictoryOverlay({ fxId, title, subtitle, color, onDone, skippable = false }: Props) {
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

  const gold = fxId === 'golden-hour'
  const crimson = fxId === 'crimson-reign'
  const stampColor = gold ? '#F59E0B' : crimson ? '#BE123C' : color
  const vars = { '--vf-ms': `${ms}ms`, '--vf-c': stampColor, '--vf-on': onColor(stampColor), '--vf-delay': `${DELAY[fxId]}ms` } as CSSProperties

  // A body-ra portolva: egy transzformált szülő (pl. a döntött kártya) nem vághatja le a teljes képernyős réteget
  return createPortal(
    <div
      role="status"
      aria-label={`${title} wins`}
      className={`vf-root ${gold ? 'vf-gold' : ''} ${crimson ? 'vf-crimson' : ''} ${reduced ? 'vf-static' : ''}`}
      style={vars}
      onClick={skippable ? () => done.current() : undefined}
    >
      <div aria-hidden className="vf-dim" />
      {!reduced && (
        <div aria-hidden className="vf-stage" style={{ position: 'absolute', inset: 0 }}>
          {fxId === 'confetti-pop' && <ConfettiPop color={color} />}
          {fxId === 'champion-stand' && <ChampionStand />}
          {fxId === 'golden-hour' && <GoldenHour />}
          {fxId === 'dart-storm' && <DartStorm color={color} />}
          {crimson && <CrimsonReign />}
        </div>
      )}
      <div className={`vf-stage ${fxId === 'dart-storm' && !reduced ? 'vf-shake' : ''}`} style={{ position: 'relative', zIndex: 3 }}>
        <div className={fxId === 'champion-stand' ? 'vf-up' : undefined} style={{ display: 'grid', placeItems: 'center' }}>
          {gold && !reduced && <Crown className="vf-crown" style={{ width: 'clamp(54px, 14vmin, 120px)', height: 'clamp(54px, 14vmin, 120px)' }} strokeWidth={2.5} fill="currentColor" />}
          <div className="vf-stamp">
            <div className="vf-kicker">Winner</div>
            <div className="cl-display vf-title">{title}</div>
            {subtitle && <div className="vf-sub">{subtitle}</div>}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}