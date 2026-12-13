import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'
import { usePassThemeStyle } from './pass-theme'

/** Egyszerű felugró ablak: sötét háttér, Esc és kattintás a háttéren zár. A `clubs` osztály viszi a témát a portálba. */
export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const theme = usePassThemeStyle()
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return createPortal(
    <div role="dialog" aria-label={title} className="clubs fixed inset-0 z-[60] grid place-items-center bg-black/70 p-4" style={theme} onClick={onClose}>
      <div className="mt-box relative w-full max-w-lg bg-card p-5 text-foreground" onClick={(e) => e.stopPropagation()}>
        <button type="button" aria-label="Close" onClick={onClose} className="mt-box-sm mt-press absolute -right-3 -top-3 grid size-9 place-items-center dp-btn">
          <X className="size-5" strokeWidth={3} />
        </button>
        <h2 className="cl-display text-2xl uppercase" style={{ lineHeight: 1 }}>{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    </div>,
    document.body,
  )
}