import '#/features/clubs/clubs.css'
import { PassShowcaseCard } from '../components/pass-showcase-card'
import { PASS_IDS } from '../lib/passes'

/**
 * A passok listája (`/passes`): minden pass egy széles, látványos kártya a saját színeivel, az exkluzív jutalmaival és a határidejével.
 * Egy kártya a `components/pass-showcase-card.tsx`; az új pass a `lib/passes.ts`-ből magától megjelenik.
 */
export function PassesIndexPage() {
  return (
    <div className="clubs mx-auto w-full max-w-6xl px-5">
      <p className="font-mono text-[10px] font-black uppercase tracking-widest text-muted-foreground">Rewards</p>
      <h1 className="cl-display text-5xl" style={{ lineHeight: 1 }}>Passes</h1>
      <p className="mt-2 max-w-xl text-sm font-semibold text-muted-foreground">Level up, claim rewards and unlock Mythic items you can't buy anywhere else.</p>
      <ul className="mt-8 flex flex-col gap-8">
        {PASS_IDS.map((id, i) => (
          <li key={id}>
            <PassShowcaseCard passId={id} index={i} />
          </li>
        ))}
      </ul>
    </div>
  )
}