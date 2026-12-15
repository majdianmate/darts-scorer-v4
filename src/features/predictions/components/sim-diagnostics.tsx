import type { SimResult } from '../lib/sim/run'
import type { SimSummary } from '../lib/sim/summary'
import type { SimPlayer } from '../lib/sim/types'

const th = 'px-3 py-2 text-left text-[11px] font-black uppercase tracking-wide'
const td = 'px-3 py-2 font-mono text-xs'
const num = (x: number | null, d = 1) => (x === null ? '–' : x.toFixed(d))

interface Props {
  sim: SimResult
  summary: SimSummary
  names: { a: string; b: string }
  players: [SimPlayer | undefined, SimPlayer | undefined]
  /** A Win oldal átlagos győzelmi esélye az A játékosra (ugyanazzal a meccshosszal), és a szimulációé. */
  winPage: number
  winSim: number
}

/** Egy játékos valódi 3 nyilas átlaga és checkout %-a a mért meccseiből. */
function actualOf(p: SimPlayer | undefined): { average: number | null; rate: number | null } {
  if (!p) return { average: null, rate: null }
  const attempts = p.byValue.reduce((a, c) => a + c.attempts, 0)
  const hits = p.byValue.reduce((a, c) => a + c.hits, 0)
  return { average: p.actual.darts > 0 ? (p.actual.points * 3) / p.actual.darts : null, rate: attempts > 0 ? (hits / attempts) * 100 : null }
}

/** Ellenőrzés: a szimuláció egyezik-e a Win oldallal, és a szimulált játékosok számai közel vannak-e a valódiakhoz. */
export function SimDiagnostics({ sim, summary, names, players, winPage, winSim }: Props) {
  const rows = [
    { name: names.a, sim: summary.players[0], actual: actualOf(players[0]), player: players[0] },
    { name: names.b, sim: summary.players[1], actual: actualOf(players[1]), player: players[1] },
  ]
  const { counters } = sim
  return (
    <section className="brut space-y-3 rounded-2xl bg-card p-4" aria-label="Checks">
      <h2 className="font-black uppercase">Checks</h2>
      <p className="text-xs text-muted-foreground">
        The match result follows the Win page; the details (points, checkouts) come from each player's real visits. The simulated averages should be close to the real ones.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-max border-collapse">
          <thead>
            <tr className="border-b-2 border-foreground">
              <th className={th}>Player</th>
              <th className={th}>Average (sim)</th>
              <th className={th}>Average (real)</th>
              <th className={th}>Checkout % (sim)</th>
              <th className={th}>Checkout % (real)</th>
              <th className={th}>Legs / match (sim)</th>
              <th className={th}>Real matches used</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.name} className="border-b border-border">
                <td className="px-3 py-2 text-sm font-bold">{r.name}</td>
                <td className={td}>{num(r.sim.average)}</td>
                <td className={td}>{num(r.actual.average)}</td>
                <td className={td}>{num(r.sim.checkoutRate)}</td>
                <td className={td}>{num(r.actual.rate)}</td>
                <td className={td}>{num(r.sim.legsPerMatch, 2)}</td>
                <td className={td}>{r.player ? `${r.player.matchesUsed} (${r.player.actual.legsWon}/${r.player.actual.legsPlayed} legs won)` : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="font-mono text-xs text-muted-foreground">
        {names.a} wins: Win page {num(winPage * 100)}% · simulation {num(winSim * 100)}% · {sim.store.count.toLocaleString('en')} matches in {Math.round(sim.ms)} ms · {num(summary.legsPerMatch, 2)} legs/match · {num(summary.triesPerLeg, 2)} tries/leg · gave up {counters.fallbacks} · capped {counters.capped}
      </p>
    </section>
  )
}
