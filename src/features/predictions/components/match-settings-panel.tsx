interface Props {
  legsToWin: number
  onLegsToWinChange: (n: number) => void
}

const field = 'brut-sm mt-1 w-full rounded-lg bg-background px-2 py-1.5 font-mono text-sm'

/** A meccs hossza, amire a win-predikció szól (a leg-modellek használják). */
export function MatchSettingsPanel({ legsToWin, onLegsToWinChange }: Props) {
  return (
    <section className="brut space-y-3 rounded-2xl bg-card p-4" aria-label="Match length">
      <h2 className="font-black uppercase">Match</h2>
      <label className="block text-sm font-bold">
        Length
        <select value={legsToWin} onChange={(e) => onLegsToWinChange(Number(e.target.value))} className={field}>
          {Array.from({ length: 11 }, (_, i) => i + 1).map((n) => (
            <option key={n} value={n}>
              First to {n} ({n === 1 ? 'single leg' : `best of ${2 * n - 1}`})
            </option>
          ))}
        </select>
      </label>
      <p className="text-[11px] text-muted-foreground">Length only affects the leg models; the others look at whole matches.</p>
    </section>
  )
}
