import { useEffect, useState } from 'react'
import { cn } from '#/lib/utils'

export interface IndexEntry { id: string; n: string; label: string; danger?: boolean }

/** Az oldalon éppen látható szekció azonosítója (görgetéskor frissül). */
function useActiveSection(ids: string[]) {
  const [active, setActive] = useState(ids[0])
  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * 0.3
      let current = ids[0]
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      // az oldal alján az utolsó szekció legyen aktív
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = ids[ids.length - 1]
      setActive(current)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll) }
  }, [ids.join('|')]) // eslint-disable-line react-hooks/exhaustive-deps
  return active
}

const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

export function SectionIndex({ entries }: { entries: IndexEntry[] }) {
  const active = useActiveSection(entries.map((e) => e.id))
  const idx = entries.findIndex((e) => e.id === active)

  return (
    <>
      {/* Mobil: vízszintesen görgethető chip-sor */}
      <nav aria-label="Settings sections" className="sticky top-0 z-30 -mx-6 flex gap-2 overflow-x-auto border-b-[3px] border-[var(--st-ink)] bg-background px-6 py-3 lg:hidden">
        {entries.map((e) => (
          <button key={e.id} type="button" onClick={() => go(e.id)} aria-current={active === e.id ? 'true' : undefined}
            className={cn('st-focus st-label shrink-0 border-[3px] border-[var(--st-ink)] px-3 py-2 text-[10px]', active === e.id ? 'bg-primary text-primary-foreground shadow-[var(--st-hard-sm)]' : 'bg-card', e.danger && active !== e.id && 'text-destructive')}>
            {e.n} {e.label}
          </button>
        ))}
      </nav>

      {/* Asztali: ragadós függőleges index csúszó jelölővel */}
      <nav aria-label="Settings sections" className="sticky top-6 hidden self-start lg:block">
        <p className="st-label mb-3 text-[10px] text-muted-foreground">Index</p>
        <ul className="relative border-[3px] border-[var(--st-ink)] bg-card shadow-[var(--st-hard)]">
          <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 z-0 h-[42px] bg-primary transition-transform duration-300 ease-[cubic-bezier(0.3,1.3,0.5,1)]" style={{ transform: `translateY(${idx * 42}px)` }} />
          {entries.map((e) => (
            <li key={e.id} className="relative z-10 h-[42px] border-b-[3px] border-[var(--st-ink)] last:border-b-0">
              <button type="button" onClick={() => go(e.id)} aria-current={active === e.id ? 'true' : undefined}
                className={cn('st-focus flex size-full items-center gap-3 px-3 text-left', e.danger && active !== e.id && 'text-destructive', active === e.id && 'text-primary-foreground')}>
                <span className="st-mono text-[10px] opacity-70">{e.n}</span>
                <span className="st-display flex-1 text-[13px]">{e.label}</span>
                {active === e.id && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
