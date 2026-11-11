import { Dartboard } from '#/features/auth/components/dartboard'
import { DartArt, Starburst } from './art'

interface RosterHeroProps {
  friendCount: number
  incomingCount: number
  onAdd: () => void
  onInvites: () => void
}

export function RosterHero({ friendCount, incomingCount, onAdd, onInvites }: RosterHeroProps) {
  return (
    <header className="r-brut-lg grid min-w-0 overflow-hidden bg-card lg:grid-cols-[1fr_380px]">
      <div className="relative overflow-hidden bg-primary px-6 pb-10 pt-8 md:px-10">
        <Dartboard className="r-spin-slow pointer-events-none absolute -right-28 top-16 w-[340px] opacity-60 sm:-right-40 sm:-top-10 sm:w-[520px] sm:opacity-90" />
        <p className="display relative text-sm text-primary-foreground md:text-base">★ Your darts crew ★</p>
        <h1 className="display relative mt-3 text-[18vw] text-primary-foreground sm:text-8xl lg:text-[8rem]">
          The
          <br />
          <span className="inline-block -rotate-2 bg-foreground px-3 text-background">Roster</span>
        </h1>
        <Starburst className="r-pop absolute right-4 top-4 size-28 rotate-6 text-base md:size-36 md:text-lg">
          <span>
            <span className="block text-3xl md:text-5xl">{friendCount}</span>
            {friendCount === 1 ? 'friend' : 'friends'}
          </span>
        </Starburst>
      </div>

      <div className="grid border-t-[3px] border-foreground lg:border-l-[3px] lg:border-t-0">
        <button type="button" onClick={onAdd}
          className="r-wiggle r-press group flex items-center justify-between gap-4 bg-warning px-6 py-7 text-left text-primary-foreground">
          <span className="display text-4xl md:text-5xl">Add<br />friend</span>
          <DartArt className="r-wiggle-target size-16 text-primary-foreground md:size-20" />
        </button>
        <button type="button" onClick={onInvites}
          className="r-press relative flex items-center justify-between gap-4 border-t-[3px] border-foreground bg-brand-deep px-6 py-7 text-left text-white">
          <span className="display text-4xl md:text-5xl">Invites</span>
          <span className="display relative text-7xl md:text-[7rem]">
            {incomingCount}
            {incomingCount > 0 && (
              <span className="absolute -right-2 top-1 flex size-4">
                <span className="r-ping absolute inline-flex size-full rounded-full bg-warning" />
                <span className="relative inline-flex size-4 rounded-full border-2 border-foreground bg-warning" />
              </span>
            )}
          </span>
        </button>
      </div>
    </header>
  )
}
