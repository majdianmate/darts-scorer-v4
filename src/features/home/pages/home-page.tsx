import { AnimatePresence } from 'motion/react'
import '#/features/clubs/clubs.css'
import { StaggerItem } from '#/components/fx/stagger-item'
import { useDashboard } from '#/features/dashboard/hooks/use-dashboard'
import { PassShowcaseCard } from '#/features/darts-pass/components/pass-showcase-card'
import { PASS_IDS } from '#/features/darts-pass/lib/passes'
import { EloMini } from '../components/elo-mini'
import { LiveMatches } from '../components/live-matches'
import { PlayNow } from '../components/play-now'
import { WolframCard } from '../components/wolfram-card'

/**
 * A főoldal (`/`, belépés után ide érkezünk). Bal oldalt a battle pass kártyák (a meglévő komponens kompakt változata),
 * jobb oldalt felül a Wolfram a napi jutalommal, alatta a gyors indítás, az élő meccsek és az ELO.
 * A részletes statisztikák a `/dashboard`-on vannak.
 */
export function HomePage() {
  const { data } = useDashboard()
  return (
    <div className="clubs mx-auto w-full min-w-0 max-w-7xl space-y-6 px-5">
      <header>
        <p className="font-mono text-xs font-black uppercase tracking-widest text-muted-foreground">Home</p>
        <h1 className="cl-display text-5xl md:text-6xl" style={{ lineHeight: 1 }}>{data ? `Hey, ${data.name}` : 'Welcome back'}</h1>
      </header>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <section className="min-w-0 space-y-4">
          <h2 className="cl-display text-2xl uppercase">Battle passes</h2>
          <ul className="flex flex-col gap-6">
            <AnimatePresence>
              {PASS_IDS.map((id, i) => (
                <StaggerItem as="li" key={id} index={i}>
                  <PassShowcaseCard passId={id} index={i} compact />
                </StaggerItem>
              ))}
            </AnimatePresence>
          </ul>
        </section>
        <aside className="order-first space-y-6 lg:order-none">
          <WolframCard />
          <PlayNow />
          <LiveMatches />
          <EloMini />
        </aside>
      </div>
    </div>
  )
}
