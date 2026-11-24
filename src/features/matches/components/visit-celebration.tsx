import { useEffect, useMemo, useRef, type CSSProperties } from 'react'

const COLORS = ['#FFC857', '#FF5D5D', '#2DD4BF', '#7C5CFF', '#FF8FD1', '#7BE05B', '#FFFFFF']
const MAX_PIECES = 300

const CSS = `
@keyframes vc-fall {
  0% { transform: translate3d(0, 0, 0) rotate(0deg); opacity: 1; }
  85% { opacity: 1; }
  100% { transform: translate3d(var(--dx), 108vh, 0) rotate(var(--rot)); opacity: 0; }
}
@keyframes vc-pop {
  0% { transform: scale(0.3); opacity: 0; }
  18% { transform: scale(1.12); opacity: 1; }
  30% { transform: scale(1); }
  80% { opacity: 1; }
  100% { transform: scale(1.05); opacity: 0; }
}
@keyframes vc-blur {
  0% { opacity: 0; }
  15% { opacity: 1; }
  75% { opacity: 1; }
  100% { opacity: 0; }
}`

/** Teljes képernyős pontszám (kissé homályos háttérrel) + annyi konfetti, ahány pontot dobtak. Magától eltűnik, a bevitelt nem blokkolja. */
export function VisitCelebration({ score, onDone }: { score: number; onDone: () => void }) {
  const done = useRef(onDone)
  done.current = onDone
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  const pieces = useMemo(
    () =>
      reduced
        ? []
        : Array.from({ length: Math.min(score, MAX_PIECES) }, () => ({
            left: Math.random() * 100,
            delay: Math.random() * 0.35,
            dur: 1.1 + Math.random() * 0.9,
            dx: (Math.random() - 0.5) * 30,
            rot: (Math.random() - 0.5) * 1440,
            size: 6 + Math.random() * 8,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            round: Math.random() < 0.3,
          })),
    [score, reduced],
  )

  useEffect(() => {
    const t = setTimeout(() => done.current(), 1700)
    return () => clearTimeout(t)
  }, [])

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[70] overflow-hidden">
      <style>{CSS}</style>

      {/* Homályos, enyhén sötétített háttér */}
      <div
        className="absolute inset-0 bg-black/25"
        style={{
          backdropFilter: 'blur(6px)',
          WebkitBackdropFilter: 'blur(6px)',
          animation: reduced ? undefined : 'vc-blur 1.6s ease-out forwards',
        }}
      />

      {pieces.map((p, i) => (
        <span
          key={i}
          className="absolute top-[-3vh] block"
          style={
            {
              left: `${p.left}%`,
              width: p.size,
              height: p.round ? p.size : p.size * 1.6,
              borderRadius: p.round ? '9999px' : 1,
              background: p.color,
              animation: `vc-fall ${p.dur}s ${p.delay}s ease-in forwards`,
              '--dx': `${p.dx}vw`,
              '--rot': `${p.rot}deg`,
            } as CSSProperties
          }
        />
      ))}
      <div className="absolute inset-0 grid place-items-center">
        <span
          className="select-none tabular-nums"
          style={{
            fontSize: 'clamp(7rem, 38vmin, 26rem)',
            fontWeight: 900,
            lineHeight: 1,
            color: '#FFC857',
            WebkitTextStroke: '0.04em #1F2937',
            textShadow: '0.06em 0.06em 0 #1F2937',
            animation: reduced ? undefined : 'vc-pop 1.6s ease-out forwards',
          }}
        >
          {score}
        </span>
      </div>
    </div>
  )
}