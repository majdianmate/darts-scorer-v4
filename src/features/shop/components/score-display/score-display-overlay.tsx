import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { MAX_PARTICLES, resolveDisplay, type Particle } from '../../lib/score-display'
import './score-display.css'

const CONFETTI = ['#FFC857', '#FF5D5D', '#2DD4BF', '#7C5CFF', '#FF8FD1', '#7BE05B', '#FFFFFF']
const rand = (a: number, b: number) => a + Math.random() * (b - a)
const pick = <T,>(list: T[]): T => list[Math.floor(Math.random() * list.length)]!

interface Piece { cls: string; style: CSSProperties }

/** Egy részecske stílusa fajta szerint (a mozgás a CSS-ben van, itt csak a véletlen paraméterek). */
function makePiece(kind: Particle, color: string, accent: string): Piece {
  const t = rand(1.1, 2)
  const d = rand(0, 0.35)
  switch (kind) {
    case 'confetti': {
      const size = rand(6, 14)
      const round = Math.random() < 0.3
      return { cls: 'sd-p--fall', style: { '--x': `${rand(0, 100)}%`, '--w': `${size}px`, '--h': `${round ? size : size * 1.6}px`, '--r': round ? '9999px' : '1px', '--bg': pick(CONFETTI), '--t': `${t}s`, '--d': `${d}s`, '--dx': `${rand(-15, 15)}vw`, '--rot': `${rand(-720, 720)}deg` } as CSSProperties }
    }
    case 'dust': {
      const size = rand(3, 8)
      return { cls: 'sd-p--fall', style: { '--x': `${rand(0, 100)}%`, '--w': `${size}px`, '--h': `${size}px`, '--r': '9999px', '--bg': 'rgb(255 255 255 / 0.75)', '--t': `${rand(1.6, 2.6)}s`, '--d': `${rand(0, 0.6)}s`, '--dx': `${rand(-6, 6)}vw`, '--rot': '0deg' } as CSSProperties }
    }
    case 'snow': {
      const size = rand(4, 11)
      return { cls: 'sd-p--fall', style: { '--x': `${rand(0, 100)}%`, '--w': `${size}px`, '--h': `${size}px`, '--r': '9999px', '--bg': Math.random() < 0.5 ? accent : '#fff', '--t': `${rand(1.8, 3)}s`, '--d': `${rand(0, 0.8)}s`, '--dx': `${rand(-10, 10)}vw`, '--rot': '0deg' } as CSSProperties }
    }
    case 'embers': {
      const size = rand(4, 10)
      return { cls: 'sd-p--embers', style: { '--x': `${rand(5, 95)}%`, '--w': `${size}px`, '--h': `${size}px`, '--r': '9999px', '--bg': Math.random() < 0.5 ? color : accent, '--t': `${rand(1.4, 2.4)}s`, '--d': `${rand(0, 0.7)}s`, '--dx': `${rand(-12, 12)}vw` } as CSSProperties }
    }
    case 'sparks': {
      const a = rand(0, Math.PI * 2)
      const dist = rand(25, 60)
      const size = rand(5, 11)
      return { cls: 'sd-p--sparks', style: { '--w': `${size}px`, '--h': `${size}px`, '--bg': Math.random() < 0.5 ? color : accent, '--t': `${rand(0.8, 1.4)}s`, '--d': `${rand(0, 0.25)}s`, '--dx': `${Math.cos(a) * dist}vmax`, '--dy': `${Math.sin(a) * dist}vmax` } as CSSProperties }
    }
    case 'lines':
      return { cls: 'sd-p--lines', style: { '--y': `${rand(8, 92)}%`, '--h': `${rand(2, 7)}px`, '--bg': Math.random() < 0.5 ? color : '#fff', '--t': `${rand(0.5, 0.9)}s`, '--d': `${rand(0, 0.5)}s` } as CSSProperties }
    case 'rings':
      return { cls: 'sd-p--rings', style: { '--bg': color, '--t': '1.2s', '--d': `${rand(0, 0.9)}s` } as CSSProperties }
    case 'rays':
      return { cls: '', style: {} }
  }
}

/**
 * A dobás értéke teljes képernyőn, a dobó felvett "Score display" tételének megjelenésével (nincs felvett tétel: arany szám konfettivel).
 * Magától eltűnik, a bevitelt nem blokkolja. A közös rész a `score-display.css`-ben van, a kijelzés saját stílusa és beállításai a tétel fájljában (`items/score-fx/`).
 */
export function ScoreDisplayOverlay({ score, itemId, onDone }: { score: number; itemId: string | null; onDone: () => void }) {
  const done = useRef(onDone)
  done.current = onDone
  const reduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const { variant, color, accent, cfg, css } = resolveDisplay(itemId)

  const pieces = useMemo(() => {
    if (reduced || !cfg.particles || cfg.particles === 'rays') return []
    const n = cfg.count === 'score' ? Math.min(score, MAX_PARTICLES) : (cfg.count ?? 0)
    return Array.from({ length: n }, () => makePiece(cfg.particles as Particle, color, accent))
  }, [cfg, score, color, accent, reduced])

  useEffect(() => {
    const t = setTimeout(() => done.current(), cfg.ms)
    return () => clearTimeout(t)
  }, [cfg.ms])

  const root = { '--ms': `${cfg.ms}ms`, '--dim': cfg.dim, '--c': color, '--a': accent } as CSSProperties
  const node = (
    <div aria-hidden className="sd-root" style={root}>
      {css && <style>{css}</style>}
      <div className="sd-dim" />
      {cfg.flash && <div className="sd-flash" />}
      {cfg.particles === 'rays' && <div className="sd-rays" />}
      {pieces.map((p, i) => <span key={i} className={`sd-p ${p.cls}`} style={p.style} />)}
      <div className="sd-center">
        <span className="sd-num" data-v={variant}>{score}</span>
      </div>
    </div>
  )
  return typeof document === 'undefined' ? null : createPortal(node, document.body)
}
