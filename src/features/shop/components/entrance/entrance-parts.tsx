/** A belépők közös építőelemei: a jelenet (az item `Scene`-je) ezeket használhatja, vagy lecserélheti a sajátjára. A stílusuk: `entrance.css`. */

/** A háttér sötétítése (a szín: `--en-dim`). */
export function Dim() {
  return <div aria-hidden className="en-dim" />
}

/** A közös név-tábla: a név, a csapat színével a bal szélén; a beúszása és a színei az `--en-*` változókból és az item CSS-éből jönnek. */
export function Plate({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="en-stage">
      <div className="en-plate">
        <div className="en-kicker">Enters the oche</div>
        <div className="cl-display en-title">{title}</div>
        {subtitle && <div className="en-sub">{subtitle}</div>}
      </div>
    </div>
  )
}
