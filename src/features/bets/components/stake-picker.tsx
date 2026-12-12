import { cn } from '#/lib/utils'
import { BET_MIN, maxStake } from '../lib/limits'

interface Props {
  value: number
  onChange: (v: number) => void
  balance: number
}

/** Tét-választó: gyors gombok + szám. A határok: 10 – (500 és az egyenleg fele). */
export function StakePicker({ value, onChange, balance }: Props) {
  const max = maxStake(balance)
  const clamp = (n: number) => Math.max(BET_MIN, Math.min(max, Math.round(n) || BET_MIN))
  const chips = [10, 50, 100, 250].filter((c) => c <= max)

  if (max < BET_MIN) {
    return <p className="font-mono text-xs font-bold uppercase text-muted-foreground">Not enough Wolfram to bet (min stake {BET_MIN}, max half of your balance).</p>
  }
  return (
    <div className="flex flex-wrap items-center gap-2">
      <input
        type="number"
        inputMode="numeric"
        min={BET_MIN}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        onBlur={() => onChange(clamp(value))}
        aria-label="Stake"
        className="mt-box-sm w-24 bg-background px-3 py-2 text-center font-mono text-lg font-black tabular-nums"
      />
      {chips.map((c) => (
        <button key={c} type="button" onClick={() => onChange(c)} className={cn('mt-box-sm mt-press px-3 py-2 font-mono text-sm font-black', value === c ? 'bg-warning text-[#1F2937]' : 'bg-card')}>
          {c}
        </button>
      ))}
      <button type="button" onClick={() => onChange(max)} className={cn('mt-box-sm mt-press px-3 py-2 font-mono text-sm font-black', value === max ? 'bg-warning text-[#1F2937]' : 'bg-card')}>
        Max {max}
      </button>
    </div>
  )
}