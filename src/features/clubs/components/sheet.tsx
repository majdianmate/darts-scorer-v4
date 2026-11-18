import { useEffect, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '#/lib/utils'

interface SheetProps { open: boolean; onClose: () => void; label: string; widthClass?: string; children: ReactNode }

/** Jobbról becsúszó panel; bezáráskor kicsúszik, és csak az animáció végén tűnik el a DOM-ból. */
export function Sheet({ open, onClose, label, widthClass = 'max-w-none', children }: SheetProps) {
  const panel = useRef<HTMLDivElement>(null)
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
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [open, onClose])

  if (!mounted) return null
  return (
    <div className={cn('clubs fixed inset-0 z-50 flex justify-end bg-[color-mix(in_oklab,var(--jet)_70%,transparent)]', open ? 'cl-fade-in' : 'cl-fade-out pointer-events-none')}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={panel} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}
        className={cn(open ? 'cl-slide' : 'cl-slide-out', 'relative flex h-full w-full flex-col overflow-y-auto border-l-[3px] border-foreground bg-background outline-none', widthClass)}>
        {children}
      </div>
    </div>
  )
}

export function SheetHeader({ title, onClose, tone = 'bg-primary' }: { title: string; onClose: () => void; tone?: string }) {
  return (
    <header className={cn('sticky top-0 z-10 flex items-center justify-between gap-4 border-b-[3px] border-foreground px-5 py-4 md:px-8', tone)}>
      <h2 className="cl-display text-3xl text-primary-foreground md:text-5xl">{title}</h2>
      <button type="button" onClick={onClose} aria-label="Close" className="cl-brut cl-press grid size-12 place-items-center bg-card text-foreground">
        <X className="size-6" strokeWidth={3} />
      </button>
    </header>
  )
}

/** Középre igazított felugró ablak (Squad modal). Ugyanúgy kicsúszik/elhalványul bezáráskor. */
export function Modal({ open, onClose, label, children }: { open: boolean; onClose: () => void; label: string; children: ReactNode }) {
  const [mounted, setMounted] = useState(open)
  useEffect(() => {
    if (open) { setMounted(true); return }
    const t = setTimeout(() => setMounted(false), 260)
    return () => clearTimeout(t)
  }, [open])
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = prev; window.removeEventListener('keydown', onKey) }
  }, [open, onClose])
  if (!mounted) return null
  return (
    <div className={cn('clubs fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[color-mix(in_oklab,var(--jet)_70%,transparent)] p-4', open ? 'cl-fade-in' : 'cl-fade-out pointer-events-none')}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={label} className={cn('cl-brut-lg relative w-full max-w-2xl bg-background', open ? 'cl-modal-in' : 'cl-fade-out')}>
        {children}
      </div>
    </div>
  )
}
