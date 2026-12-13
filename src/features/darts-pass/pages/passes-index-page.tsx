import { Link } from '@tanstack/react-router'
import { Crown } from 'lucide-react'
import '#/features/clubs/clubs.css'
import { PassThemeProvider } from '../components/pass-theme'
import { usePass } from '../hooks/use-pass'
import { countClaimable } from '../lib/card-state'
import { PASS_IDS, passDef, type PassId } from '../lib/passes'

/** A passok listája (`/passes`): minden pass egy kártya a saját színeivel, a szinttel és az átvehető jutalmak számával. Kattintásra a pass saját oldala nyílik. */
export function PassesIndexPage() {
  return (
    <div className="clubs mx-auto w-full max-w-5xl px-5">
      <p className="font-mono text-[10px] font-black uppercase tracking-widest text-muted-foreground">Rewards</p>
      <h1 className="cl-display text-5xl" style={{ lineHeight: 1 }}>Passes</h1>
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {PASS_IDS.map((id) => (
          <li key={id}>
            <PassTile passId={id} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function PassTile({ passId }: { passId: PassId }) {
  const def = passDef(passId)
  const { data } = usePass(passId)
  const ready = data ? countClaimable(passId, data).plain : 0
  const pct = !data ? 0 : data.maxed ? 100 : Math.round((data.into / data.need) * 100)
  return (
    <PassThemeProvider passId={passId}>
      <Link to="/passes/$passId" params={{ passId }} className="mt-box mt-press block overflow-hidden bg-card text-foreground">
        <div className="dp-stage px-4 py-5 text-white">
          <p className="dp-accent-text font-mono text-[10px] font-black uppercase tracking-widest">Pass</p>
          <h2 className="cl-display text-3xl" style={{ lineHeight: 1 }}>{def.name}</h2>
        </div>
        <div className="dp-track space-y-3 p-4">
          <div className="flex items-baseline justify-between">
            <p className="cl-display text-2xl tabular-nums" style={{ lineHeight: 1 }}>
              Lvl {data?.level ?? 0} <span className="text-muted-foreground">/ {def.maxLevel}</span>
            </p>
            {data?.premium && (
              <span className="dp-btn-premium inline-flex items-center gap-1 px-2 py-0.5 font-mono text-[10px] font-black uppercase">
                <Crown className="size-3" strokeWidth={3} /> Premium
              </span>
            )}
          </div>
          <div className="dp-bar h-3 overflow-hidden">
            <i style={{ width: `${pct}%` }} />
          </div>
          <p className="font-mono text-[11px] font-black uppercase text-muted-foreground">
            {data ? (ready > 0 ? <span className="dp-accent-text">{ready} reward{ready === 1 ? '' : 's'} ready to claim</span> : data.maxed ? 'Completed' : `${data.into} / ${data.need} XP to next level`) : 'Loading...'}
          </p>
        </div>
      </Link>
    </PassThemeProvider>
  )
}