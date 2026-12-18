import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowRight, Crosshair, Dices, Swords } from 'lucide-react'
import { motion } from 'motion/react'
import { CountUp } from '#/components/fx/count-up'
import { useOpenBets } from '#/features/bets/hooks/use-bets'
import { cn } from '#/lib/utils'

function Tile({ to, tone, icon, title, hint, badge }: { to: string; tone: string; icon: ReactNode; title: string; hint: string; badge?: ReactNode }) {
  return (
    <motion.div whileHover={{ x: 6 }} whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 500, damping: 26 }}>
      <Link to={to} className={cn('mt-box-sm mt-press group flex items-center gap-3 px-4 py-3 no-underline', tone)}>
        <span className="grid size-10 shrink-0 place-items-center border-2 border-black bg-white/90 text-black">{icon}</span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-black uppercase leading-tight">{title}</span>
          <span className="block truncate font-mono text-[11px] font-bold uppercase opacity-70">{hint}</span>
        </span>
        {badge}
        <ArrowRight className="size-5 shrink-0 transition-transform group-hover:translate-x-1" strokeWidth={3} />
      </Link>
    </motion.div>
  )
}

/** Három nagy gomb: új meccs, gyakorlás, fogadások (a nyitottak számával). */
export function PlayNow() {
  const { data: open } = useOpenBets()
  return (
    <section className="space-y-3">
      <h2 className="cl-display text-2xl uppercase">Play now</h2>
      <Tile to="/match" tone="bg-primary text-primary-foreground" icon={<Swords className="size-5" strokeWidth={3} />} title="New match" hint="Start or continue a game" />
      <Tile to="/training" tone="bg-card text-foreground" icon={<Crosshair className="size-5" strokeWidth={3} />} title="Practice" hint="Train your aim and checkouts" />
      <Tile
        to="/bets"
        tone="bg-card text-foreground"
        icon={<Dices className="size-5" strokeWidth={3} />}
        title="Bets"
        hint="Back your predictions"
        badge={open && open.length > 0 ? <span className="rounded-sm bg-black px-2 py-0.5 font-mono text-xs font-black text-white"><CountUp value={open.length} duration={0.5} /> open</span> : null}
      />
    </section>
  )
}
