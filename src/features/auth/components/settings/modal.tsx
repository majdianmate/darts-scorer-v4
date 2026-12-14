import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '#/lib/utils'

interface ModalProps { open: boolean; onClose: () => void; title: string; children: ReactNode }

/** Középre igazított ablak: belépő és kilépő animációval, halftone háttérrel. */
export function Modal({ open, onClose, title, children }: ModalProps) {
  const [mounted, setMounted] = useState(open)
  const panel = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (open) { setMounted(true); return }
    const t = setTimeout(() => setMounted(false), 230)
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
  return createPortal(
    <div className={cn('st fixed inset-0 z-50 grid place-items-center overflow-y-auto p-4', open ? 'st-fade-in' : 'st-fade-out pointer-events-none')} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div aria-hidden className="st-halftone pointer-events-none absolute inset-0 bg-[color-mix(in_oklab,var(--jet)_72%,transparent)] opacity-100" style={{ backgroundImage: 'radial-gradient(color-mix(in oklab, var(--smoke) 14%, transparent) 1.2px, transparent 1.4px)' }} />
      <div ref={panel} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}
        className={cn('relative w-full max-w-lg border-[3px] border-[var(--st-ink)] bg-card shadow-[10px_10px_0_0_var(--st-ink)] outline-none', open ? 'st-modal-in' : 'st-modal-out')}>
        <div aria-hidden className="st-hazard h-3 border-b-[3px] border-[var(--st-ink)]" />
        <div className="p-6">
          <button type="button" onClick={onClose} aria-label="Close" className="st-focus st-press absolute right-4 top-6 grid size-9 place-items-center border-[3px] border-[var(--st-ink)] bg-card">
            <X className="size-4" strokeWidth={3} />
          </button>
          {children}
        </div>
      </div>
    </div>
  , document.body)
}
