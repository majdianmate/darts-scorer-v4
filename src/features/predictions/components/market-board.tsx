import type { SideOdds } from '../lib/odds'

export interface BoardRow {
  id: string
  label: string
  probability: number
  low: number
  high: number
  yes: SideOdds
  no: SideOdds
  /** 'ok', vagy miért nem ajánlható ('too rare' / 'too likely'). */
  status: 'ok' | 'too rare' | 'too likely'
  voidShare: number
  /** Annak a korábbi sornak a száma, amelyik pontosan ugyanazt az eseményt jelenti (ugyanaz a szorzó); null, ha nincs ilyen. */
  sameAs: number | null
}

const th = 'px-3 py-2 text-left text-[11px] font-black uppercase tracking-wide'
const td = 'px-3 py-2 font-mono text-xs'
const pct = (x: number) => `${(x * 100).toFixed(1)}%`
const odd = (o: SideOdds) => `${o.offered.toFixed(2)}${o.capped ? '+' : ''}`

interface Props {
  rows: BoardRow[]
  selectedId: string | null
  onSelect: (id: string) => void
  onRemove: (id: string) => void
}

/** A piacok listája: esély, 90%-os tartomány, a két oldal szorzója, ajánlhatóság, és hogy melyik másik sorral azonos az esemény. */
export function MarketBoard({ rows, selectedId, onSelect, onRemove }: Props) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max border-collapse">
        <thead>
          <tr className="border-b-2 border-foreground">
            <th className={th}>#</th>
            <th className={th}>Market</th>
            <th className={th}>Chance</th>
            <th className={th}>90% range</th>
            <th className={th}>Yes</th>
            <th className={th}>No</th>
            <th className={th}>Offer</th>
            <th className={th}>Same event as</th>
            <th className={th} />
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.id} onClick={() => onSelect(r.id)} className={`cursor-pointer border-b border-border ${r.id === selectedId ? 'bg-muted' : ''}`}>
              <td className={`${td} text-muted-foreground`}>{i + 1}</td>
              <td className="px-3 py-2 text-sm font-bold">{r.label}</td>
              <td className={td}>{pct(r.probability)}</td>
              <td className={td}>
                {pct(r.low)} – {pct(r.high)}
              </td>
              <td className={td}>{odd(r.yes)}</td>
              <td className={td}>{odd(r.no)}</td>
              <td className={`${td} ${r.status === 'ok' ? '' : 'text-muted-foreground'}`}>
                {r.status}
                {r.voidShare > 0.0005 ? ` · void ${pct(r.voidShare)}` : ''}
              </td>
              <td className={td}>{r.sameAs === null ? '' : `#${r.sameAs}`}</td>
              <td className={td}>
                <button
                  type="button"
                  aria-label={`Remove ${r.label}`}
                  onClick={(e) => {
                    e.stopPropagation()
                    onRemove(r.id)
                  }}
                  className="font-black text-muted-foreground"
                >
                  ×
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
