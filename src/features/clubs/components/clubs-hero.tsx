import type { ReactNode } from 'react'
import { Shield } from 'lucide-react'
import { cn } from '#/lib/utils'
import { Dartboard } from '#/features/auth/components/dartboard'

interface Props { clubCount: number; invites: number; onNew: () => void; onInvites: () => void }

/** Ugyanaz a fejléc-felépítés, mint a Friends oldalon (hero + két nagy csempe). */
export function ClubsHero({ clubCount, invites, onNew, onInvites }: Props) {
  return (
    <header className="cl-brut-lg grid min-w-0 overflow-hidden bg-card lg:grid-cols-[1fr_380px]">
      <div className="relative overflow-hidden bg-primary px-6 pb-10 pt-8 md:px-10">
        <Dartboard className="cl-spin-slow pointer-events-none absolute -right-28 top-16 w-[340px] opacity-60 sm:-right-40 sm:-top-10 sm:w-[520px] sm:opacity-90" />
        <p className="cl-display relative text-sm text-primary-foreground md:text-base">★ Your crews ★</p>
        <h1 className="cl-display relative mt-3 text-[18vw] text-primary-foreground sm:text-8xl lg:text-[8rem]">
          The
          <br />
          <span className="inline-block -rotate-2 bg-foreground px-3 text-background">Clubs</span>
        </h1>
        <Starburst className="cl-pop absolute right-4 top-4 size-28 rotate-6 text-base md:size-36 md:text-lg">
          <span>
            <span className="block text-3xl md:text-5xl">{clubCount}</span>
            {clubCount === 1 ? 'club' : 'clubs'}
          </span>
        </Starburst>
      </div>

      <div className="grid border-t-[3px] border-foreground lg:border-l-[3px] lg:border-t-0">
        <button type="button" onClick={onNew} className="cl-wiggle cl-press group flex items-center justify-between gap-4 bg-warning px-6 py-7 text-left text-primary-foreground">
          <span className="cl-display text-4xl md:text-5xl">New<br />club</span>
          <Shield className="cl-wiggle-target size-16 md:size-20" strokeWidth={3} />
        </button>
        <button type="button" onClick={onInvites} className="cl-press relative flex items-center justify-between gap-4 border-t-[3px] border-foreground bg-brand-deep px-6 py-7 text-left text-white">
          <span className="cl-display text-4xl md:text-5xl">Invites</span>
          <span className="cl-display relative text-7xl md:text-[7rem]">
            {invites}
            {invites > 0 && (
              <span className="absolute -right-2 top-1 flex size-4">
                <span className="cl-ping absolute inline-flex size-full rounded-full bg-warning" />
                <span className="relative inline-flex size-4 rounded-full border-2 border-foreground bg-warning" />
              </span>
            )}
          </span>
        </button>
      </div>
    </header>
  )
}

function Starburst({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn('cl-display grid place-items-center bg-warning text-center text-primary-foreground', className)}
      style={{ clipPath: 'polygon(50% 0, 61% 18%, 82% 10%, 82% 32%, 100% 40%, 86% 56%, 98% 76%, 76% 78%, 70% 100%, 50% 86%, 30% 100%, 24% 78%, 2% 76%, 14% 56%, 0 40%, 18% 32%, 18% 10%, 39% 18%)' }}>
      {children}
    </span>
  )
}
export const ClubTag = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={cn('cl-display cl-brut inline-block px-3 py-1 text-sm md:text-base', className)}>{children}</span>
)
