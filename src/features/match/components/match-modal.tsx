import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'

/** A létrehozó ablak váza: sötétített háttér, középre igazított panel, Esc / háttérkattintás zár, a lap nem görög alatta. */
export function MatchModal({ label, onClose, children }: { label: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div
      className="mt-fade-in fixed inset-0 z-50 grid place-items-center bg-[color-mix(in_oklab,var(--mt-ink)_70%,transparent)] p-3 sm:p-6"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div role="dialog" aria-modal="true" aria-label={label} className="mt-box-lg mt-modal-in flex max-h-[calc(100dvh-1.5rem)] w-full max-w-5xl flex-col overflow-hidden bg-background sm:max-h-[calc(100dvh-3rem)]">
        {children}
      </div>
    </div>
  )
}

export function ModalClose({ onClose }: { onClose: () => void }) {
  return (
    <button type="button" onClick={onClose} aria-label="Close" className="mt-box-sm mt-press grid size-10 shrink-0 place-items-center bg-card text-foreground">
      <X className="size-5" strokeWidth={3} />
    </button>
  )
}