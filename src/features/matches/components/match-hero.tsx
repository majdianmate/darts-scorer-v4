interface Props { tag: string; badge: string; line: string }

export function MatchHero({ tag, badge, line }: Props) {
  return (
    <header className="mt-box-lg relative overflow-hidden bg-primary px-6 pb-10 pt-8 md:px-10">
      <span className="inline-block -rotate-1 border-[3px] border-[var(--mt-ink)] bg-warning px-2 py-1 text-xs font-black uppercase text-[#1F2937]">{tag}</span>
      <h1 className="cl-display relative mt-4 text-[16vw] text-white sm:text-8xl">
        New <span className="inline-block -rotate-1 border-[3px] border-[var(--mt-ink)] bg-background px-3 text-foreground">Match</span>
      </h1>
      <p className="relative mt-4 max-w-sm text-sm font-bold text-primary-foreground">Pick the game, build the teams, set the throwing order. Chalk's ready.</p>
      <span className="cl-display cl-pop absolute bottom-6 right-6 hidden rotate-2 border-[3px] border-[var(--mt-ink)] bg-[var(--mt-ink)] px-5 py-4 text-4xl text-warning sm:block" title={line}>{badge}</span>
    </header>
  )
}

export function MatchMarquee({ words }: { words: string[] }) {
  const row = [...words, ...words, ...words]
  return (
    <div className="w-full max-w-full overflow-hidden border-y-[3px] border-[var(--mt-ink)] bg-[var(--mt-ink)] py-2 text-white [contain:inline-size]" aria-hidden>
      <div className="cl-marquee flex w-max whitespace-nowrap">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0">
            {row.map((w, i) => <span key={i} className="cl-display px-5 text-lg md:text-xl">{w} <span className="text-warning">✦</span></span>)}
          </div>
        ))}
      </div>
    </div>
  )
}