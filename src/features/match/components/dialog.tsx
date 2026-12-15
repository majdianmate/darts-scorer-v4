import { useEffect  } from 'react'
import type {ReactNode} from 'react';
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { cn } from '#/lib/utils'

interface Props {
  title: string
  onClose: () => void
  /** A fejléc háttere (Tailwind osztály). */
  tone?: string
  children: ReactNode
  /** Széles ablak (fogadások: lista + diagram egymás mellett). */
  wide?: boolean
}

/**
 * Kisebb ablak a létrehozó modal fölött (játékos választó, squad import, random csapatok).
 * Az Esc csak ezt zárja (a modalt nem), a háttérre kattintás szintén.
 */
export function Dialog({ title, onClose, tone = 'bg-primary text-primary-foreground', children, wide = false }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      onClose()
    }
    // capture: előbb fut, mint a modal Esc-kezelője
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [onClose])

  return createPortal(
    <div
      className="mt-fade-in fixed inset-0 z-[60] grid place-items-center overflow-y-auto bg-[color-mix(in_oklab,var(--mt-ink)_70%,transparent)] p-4"
      onMouseDown={(e) => {
        e.stopPropagation()
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div role="dialog" aria-modal="true" aria-label={title} className={cn('mt-box-lg mt-modal-in w-full bg-card text-foreground', wide ? 'max-w-5xl' : 'max-w-xl')}>
        <header className={cn('flex items-center justify-between gap-4 border-b-[3px] border-[var(--mt-ink)] px-5 py-4', tone)}>
          <h2 className="text-3xl font-black uppercase tracking-tight">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="mt-box-sm mt-press grid size-11 place-items-center bg-card text-foreground">
            <X className="size-5" strokeWidth={3} />
          </button>
        </header>
        {children}
      </div>
    </div>,
    document.body,
  )
}