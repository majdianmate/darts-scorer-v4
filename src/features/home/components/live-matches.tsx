import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { StaggerItem } from '#/components/fx/stagger-item'
import { useActiveMatches } from '#/features/match/hooks/use-match-lists'

/** A futó meccsek (a tiéd és a klubodé): kártya "Continue" gombbal; ha nincs, halk üres állapot. */
export function LiveMatches() {
  const { data: active = [] } = useActiveMatches()
  return (
    <section className="space-y-3">
      <h2 className="cl-display text-2xl uppercase">
        Live {active.length > 0 && <span className="font-mono text-base font-bold text-muted-foreground">({active.length})</span>}
      </h2>
      {active.length === 0 ? (
        <div className="mt-hatch grid h-24 place-items-center rounded-md border-[3px] border-dashed border-foreground/30 text-center">
          <p className="font-mono text-xs font-black uppercase text-muted-foreground">No live matches</p>
        </div>
      ) : (
        <ul className="space-y-3">
          <AnimatePresence mode="popLayout">
            {active.slice(0, 3).map((m, k) => (
              <StaggerItem as="li" key={m.id} index={k}>
                <Link to="/match/$matchId" params={{ matchId: m.id }} className="mt-box-sm mt-press block bg-card p-3 text-foreground no-underline">
                  <p className="flex items-center gap-2 font-mono text-[10px] font-black uppercase tracking-wider text-muted-foreground">
                    <span className="size-2 animate-pulse rounded-full bg-red-500" /> Live{m.club ? ` · ${m.club.name}` : ''}
                  </p>
                  <p className="mt-1 flex flex-wrap items-center gap-x-2 font-black">
                    {m.teams.map((t, i) => (
                      <span key={t.id} className="flex items-center gap-1.5">
                        {i > 0 && <span className="text-muted-foreground">vs</span>}
                        <span className="size-3 rounded-sm border-2 border-black" style={{ background: t.color }} />
                        <span className="truncate">{t.name}</span>
                      </span>
                    ))}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-xs font-black uppercase">Continue <ArrowRight className="size-3.5" strokeWidth={3} /></p>
                </Link>
              </StaggerItem>
            ))}
          </AnimatePresence>
        </ul>
      )}
    </section>
  )
}
