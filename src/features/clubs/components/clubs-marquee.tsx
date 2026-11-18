const WORDS = ['SQUAD UP', 'LEAGUE NIGHT', 'BULLSEYE', 'GAME ON', 'TRIPLE 20', 'CHECKOUT', 'HOUSE RULES']

export function ClubsMarquee() {
  const row = [...WORDS, ...WORDS]
  return (
    <div className="w-full max-w-full overflow-hidden [contain:inline-size] border-y-[3px] border-foreground bg-foreground py-2 text-background" aria-hidden>
      <div className="cl-marquee flex w-max whitespace-nowrap">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0">
            {row.map((w, i) => <span key={i} className="cl-display px-5 text-xl md:text-2xl">{w} <span className="text-primary">✦</span></span>)}
          </div>
        ))}
      </div>
    </div>
  )
}
