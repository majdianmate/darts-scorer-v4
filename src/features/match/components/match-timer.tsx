import { useEffect, useState } from 'react'

const pad = (n: number) => String(n).padStart(2, '0')

/** Az eltelt idő `since`-től; `until`-ig áll (befejezett meccsnél), különben másodpercenként számol. */
export function MatchTimer({ since, until }: { since: Date; until: Date | null }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (until) return
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [until])

  const secs = Math.max(0, Math.floor(((until ? until.getTime() : now) - since.getTime()) / 1000))
  const h = Math.floor(secs / 3600)
  const m = Math.floor((secs % 3600) / 60)
  const s = secs % 60
  return (
    <span className="rounded-md bg-[var(--mt-ink)] px-2.5 py-1.5 font-mono text-sm font-black tabular-nums text-[#2DD4BF]">
      {h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`}
    </span>
  )
}