import { useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { LogOut, MoreHorizontal } from 'lucide-react'
import { cn } from '#/lib/utils'
import { DockButton } from './dock-button'

type Back = { kind: 'club'; clubId: string } | { kind: 'matches' }

const item = 'flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-black uppercase text-foreground no-underline hover:bg-muted'

/** A meccs menüje: lefelé nyílik a gombról, kívülre kattintva / Esc-re bezárul. */
export function MatchMenu({ title, back }: { title: string; back: Back }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const down = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false) }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('pointerdown', down)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('keydown', key)
    }
  }, [open])

  return (
    <div ref={ref} className="relative">
      <DockButton label="More" active={open} onClick={() => setOpen((o) => !o)}><MoreHorizontal className="size-5" strokeWidth={3} /></DockButton>
      {open && (
        <div role="menu" className="mt-box-sm absolute right-0 top-full z-50 mt-3 w-72 overflow-hidden bg-card text-foreground">
          <p className="border-b-2 border-dashed border-foreground/20 px-4 py-3 font-mono text-[11px] font-black uppercase tracking-wider text-muted-foreground">{title}</p>
          {back.kind === 'club' ? (
            <Link to="/clubs/$clubId" params={{ clubId: back.clubId }} role="menuitem" onClick={() => setOpen(false)} className={cn(item)}>
              <LogOut className="size-4" strokeWidth={3} /> Back to club
            </Link>
          ) : (
            <Link to="/matches" role="menuitem" onClick={() => setOpen(false)} className={cn(item)}>
              <LogOut className="size-4" strokeWidth={3} /> Back to matches
            </Link>
          )}
        </div>
      )}
    </div>
  )
}