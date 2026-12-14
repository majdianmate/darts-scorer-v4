import { Dartboard } from '../../../../components/dartboard'

/** Fogaskerék, közepén céltáblával. */
function GearBoard() {
  const teeth = Array.from({ length: 12 }, (_, i) => i * 30)
  return (
    <div className="relative size-40 md:size-52" aria-hidden>
      <svg viewBox="0 0 200 200" className="st-gear absolute inset-0">
        <g fill="var(--jet)">
          {teeth.map((a) => <rect key={a} x="88" y="2" width="24" height="30" rx="3" transform={`rotate(${a} 100 100)`} />)}
          <circle cx="100" cy="100" r="80" />
        </g>
      </svg>
      <Dartboard withDart className="absolute inset-[16%]" />
    </div>
  )
}

export function SettingsHero() {
  return (
    <header className="st-dots flex flex-wrap items-center justify-between gap-6 border-[3px] border-[var(--st-ink)] bg-card px-6 py-8 shadow-[var(--st-hard-lg)] md:px-10">
      <div>
        <p className="st-label flex items-center gap-2 text-[var(--dark-cyan)] dark:text-primary"><span className="size-2.5 bg-warning" /> Control room</p>
        <h1 className="st-display mt-4 inline-block -rotate-1 bg-[var(--jet)] px-5 py-3 text-5xl leading-[0.9] text-[var(--smoke)] md:text-7xl">Settings</h1>
        <p className="st-label mt-4 text-[10px] text-foreground">Your player card · your rules</p>
      </div>
      <GearBoard />
    </header>
  )
}
