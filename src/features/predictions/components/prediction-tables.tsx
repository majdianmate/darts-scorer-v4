import { curveStats, betaCurve  } from '../lib/curve'
import type { EngineRun } from '../lib/engine'
import type { PairRecord, PlayerForm } from '../lib/types'

const pct = (x: number) => `${(x * 100).toFixed(1)}%`
const th = 'px-3 py-2 text-left text-[11px] font-black uppercase tracking-wide'
const td = 'px-3 py-2 font-mono text-xs'

interface PlayersProps {
  players: PlayerForm[]
  colors: ReadonlyMap<string, string>
}

/** Játékosonként egy oszlop: a nyerési görbe alapadatai és összefoglalója (új játékos kijelölésekor új oszlop). */
export function PlayersTable({ players, colors }: PlayersProps) {
  const rows = players.map((p) => {
    const n = p.wins + p.losses
    return { p, n, stats: curveStats(betaCurve(1 + p.wins, 1 + p.losses)) }
  })
  const lines: { label: string; value: (r: (typeof rows)[number]) => string }[] = [
    { label: 'Matches', value: (r) => String(r.n) },
    { label: 'Wins', value: (r) => String(r.p.wins) },
    { label: 'Losses', value: (r) => String(r.p.losses) },
    { label: 'Raw win rate', value: (r) => (r.n ? pct(r.p.wins / r.n) : '–') },
    { label: 'Legs won / lost', value: (r) => `${r.p.legWins} / ${r.p.legLosses}` },
    { label: 'Leg win rate', value: (r) => (r.p.legWins + r.p.legLosses ? pct(r.p.legWins / (r.p.legWins + r.p.legLosses)) : '–') },
    { label: 'Curve mean', value: (r) => pct(r.stats.mean) },
    { label: 'Curve peak', value: (r) => pct(r.stats.mode) },
    { label: '90% range', value: (r) => `${pct(r.stats.low)} – ${pct(r.stats.high)}` },
    { label: 'ELO', value: (r) => String(r.p.elo) },
    { label: 'ELO matches', value: (r) => String(r.p.eloMatches) },
  ]
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max border-collapse">
        <thead>
          <tr className="border-b-2 border-foreground">
            <th className={th}>Win curve inputs</th>
            {rows.map(({ p }) => (
              <th key={p.id} className={th}>
                <span className="mr-1.5 inline-block size-2.5 rounded-full border border-foreground align-middle" style={{ background: colors.get(p.id) }} />
                {p.name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.label} className="border-b border-border">
              <td className={`${td} font-bold`}>{l.label}</td>
              {rows.map((r) => (
                <td key={r.p.id} className={td}>{l.value(r)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Páronként az egymás elleni mérleg (csak ha legalább két játékos van kijelölve). */
export function PairsTable({ players, pairs }: { players: PlayerForm[]; pairs: PairRecord[] }) {
  if (pairs.length === 0) return null
  const name = (id: string) => players.find((p) => p.id === id)?.name ?? '?'
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max border-collapse">
        <thead>
          <tr className="border-b-2 border-foreground">
            <th className={th}>Head-to-head</th>
            <th className={th}>Score</th>
            <th className={th}>Matches</th>
            <th className={th}>Legs</th>
          </tr>
        </thead>
        <tbody>
          {pairs.map((p) => (
            <tr key={`${p.aId}-${p.bId}`} className="border-b border-border">
              <td className={`${td} font-bold`}>{name(p.aId)} vs {name(p.bId)}</td>
              <td className={td}>{p.aWins} – {p.bWins}</td>
              <td className={td}>{p.aWins + p.bWins}</td>
              <td className={td}>{p.aLegWins} – {p.bLegWins}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** A modellek: súly, részesedés, eredmény és a bemenő számok; alul a kiszámolt (kevert) görbe. */
export function ModelsTable({ run, aName, bName }: { run: EngineRun; aName: string; bName: string }) {
  const blended = run.blended ? curveStats(run.blended) : null
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-max border-collapse">
        <thead>
          <tr className="border-b-2 border-foreground">
            <th className={th}>Model</th>
            <th className={th}>Weight</th>
            <th className={th}>Share</th>
            <th className={th}>{aName} wins (mean)</th>
            <th className={th}>90% range</th>
            <th className={th}>What it used</th>
          </tr>
        </thead>
        <tbody>
          {run.models.map((m) => {
            const s = m.result.curve ? curveStats(m.result.curve) : null
            return (
              <tr key={m.id} className="border-b border-border align-top">
                <td className={`${td} font-bold`}>{m.label}</td>
                <td className={td}>{m.weight.toFixed(1)}</td>
                <td className={td}>{(m.share * 100).toFixed(0)}%</td>
                <td className={td}>{s ? pct(s.mean) : '–'}</td>
                <td className={td}>{s ? `${pct(s.low)} – ${pct(s.high)}` : '–'}</td>
                <td className={`${td} text-muted-foreground`}>
                  {m.result.inputs.map((i) => `${i.label}: ${i.value}`).join(' · ')}
                  {m.result.note ? ` — ${m.result.note}` : ''}
                </td>
              </tr>
            )
          })}
          <tr className="border-t-2 border-foreground bg-muted">
            <td className={`${td} font-black`}>Blended</td>
            <td className={td}>{run.models.reduce((a, m) => a + (m.share > 0 ? m.weight : 0), 0).toFixed(1)}</td>
            <td className={td}>100%</td>
            <td className={`${td} font-black`}>{blended ? pct(blended.mean) : '–'}</td>
            <td className={td}>{blended ? `${pct(blended.low)} – ${pct(blended.high)}` : '–'}</td>
            <td className={`${td} text-muted-foreground`}>{blended ? `${bName} wins: ${pct(1 - blended.mean)} · median ${pct(blended.median)}` : 'No model has data.'}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}
