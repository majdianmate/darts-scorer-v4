import { useEffect, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '#/lib/utils'

interface SheetProps {
  open: boolean
  onClose: () => void
  label: string
  /** Pl. "max-w-2xl" — alapból teljes szélesség. */
  widthClass?: string
  children: ReactNode
}

/** Jobbról becsúszó, teljes magasságú panel. Esc-re és a háttérre kattintva bezárul. */
export function Sheet({ open, onClose, label, widthClass = 'max-w-none', children }: SheetProps) {
  const panel = useRef<HTMLDivElement>(null)
  // Bezáráskor a panel még kicsúszik, és csak az animáció végén tűnik el a DOM-ból.
  const [mounted, setMounted] = useState(open)
  useEffect(() => {
    if (open) { setMounted(true); return }
    const t = setTimeout(() => setMounted(false), 320)
    return () => clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    panel.current?.focus()
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!mounted) return null
  return (
    <div className={cn('roster fixed inset-0 z-50 flex justify-end bg-[color-mix(in_oklab,var(--jet)_70%,transparent)]', open ? 'r-fade-in' : 'r-fade-out pointer-events-none')} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={panel} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
        className={cn(open ? 'r-slide' : 'r-slide-out', 'relative flex h-full w-full flex-col overflow-y-auto border-l-[3px] border-foreground bg-background outline-none', widthClass)}>
        {children}
      </div>
    </div>
  )
}

export function SheetHeader({ title, onClose, tone = 'bg-primary' }: { title: string; onClose: () => void; tone?: string }) {
  return (
    <header className={cn('sticky top-0 z-10 flex items-center justify-between gap-4 border-b-[3px] border-foreground px-5 py-4 md:px-8', tone)}>
      <h2 className="display text-3xl text-primary-foreground md:text-5xl">{title}</h2>
      <button type="button" onClick={onClose} aria-label="Close"
        className="r-brut r-press grid size-12 place-items-center bg-card text-foreground">
        <X className="size-6" strokeWidth={3} />
      </button>
    </header>
  )
}
