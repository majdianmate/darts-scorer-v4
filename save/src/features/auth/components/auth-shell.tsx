import type { ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { Target } from 'lucide-react'
import { APP_NAME } from '../lib/brand'
import { Dartboard } from './dartboard'

function Brand({ className }: { className?: string }) {
  return (
    <Link to="/" className={`flex w-fit items-center gap-3 ${className ?? ''}`}>
      <span className="brut-sm flex size-10 items-center justify-center rounded-xl bg-foreground text-background">
        <Target className="size-5" />
      </span>
      <span className="text-lg font-extrabold tracking-tight">{APP_NAME}</span>
    </Link>
  )
}

/** Auth váz (desktop-first): bal oldalt a nagy, színes plakát, jobb oldalt az űrlap. */
export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1.15fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:gap-16">
        <Brand />

        <div className="relative z-10">
          <h2 className="text-[5rem] font-black uppercase leading-[0.85] tracking-tighter">
            Keep
            <br />
            score.
            <br />
            <span className="brut mt-3 inline-block -rotate-2 bg-foreground px-4 pb-2 pt-1 text-background">Win legs.</span>
          </h2>
          <p className="mt-8 max-w-xs text-lg font-semibold">Every leg, every checkout, every 180. Settled.</p>
        </div>

        <Dartboard withDart className="pointer-events-none absolute -bottom-[34%] -right-[30%] w-[96%] max-w-[900px]" />

        <span className="sticker-pop brut absolute right-[12%] top-[14%] z-10 flex size-28 items-center justify-center rounded-full bg-warning text-4xl font-black text-[var(--jet)]">
          180!
        </span>
      </aside>

      <div className="flex flex-col bg-background px-8 py-10">
        <Brand className="lg:hidden" />
        <main className="flex flex-1 items-center justify-center py-10">
          <div className="w-full max-w-md">{children}</div>
        </main>
      </div>
    </div>
  )
}
