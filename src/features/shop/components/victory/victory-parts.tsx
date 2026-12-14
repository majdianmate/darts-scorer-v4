import type { ReactNode } from 'react'

/** A victory effektek közös építőelemei: a jelenet (az item `Scene`-je) ezeket használhatja, vagy lecserélheti a sajátjára. A stílusuk: `victory-fx.css`. */

/** A háttér sötétítése. */
export function Dim() {
  return <div aria-hidden className="vf-dim" />
}

/** A díszek (részecskék, fények) rétege a felirat mögött; mozgáscsökkentésnél ne rajzold ki. */
export function Backdrop({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden className="vf-stage" style={{ position: 'absolute', inset: 0 }}>
      {children}
    </div>
  )
}

/** A közös bélyeg ("Winner" + a név); a becsapódását a `--vf-delay` időzíti. */
export function Stamp({ title, subtitle, shake = false, lift = false, head }: { title: string; subtitle?: string; shake?: boolean; lift?: boolean; head?: ReactNode }) {
  return (
    <div className={`vf-stage ${shake ? 'vf-shake' : ''}`} style={{ position: 'relative', zIndex: 3 }}>
      <div className={lift ? 'vf-up' : undefined} style={{ display: 'grid', placeItems: 'center' }}>
        {head}
        <div className="vf-stamp">
          <div className="vf-kicker">Winner</div>
          <div className="cl-display vf-title">{title}</div>
          {subtitle && <div className="vf-sub">{subtitle}</div>}
        </div>
      </div>
    </div>
  )
}
