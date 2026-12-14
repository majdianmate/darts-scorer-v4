import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { cn } from '#/lib/utils'
import { isTopOverlay, lockScroll, pushOverlay, removeOverlay, unlockScroll } from '#/lib/overlay-stack'

/** Mennyi ideig marad a képernyőn a kilépő animáció alatt (ms). */
const EXIT_MS = 200

export type OverlayVariant = 'modal' | 'sheet' | 'dialog'

interface OverlayProps {
  open: boolean
  onClose: () => void
  /** Az ablak címe (kiírjuk, és a képernyőolvasó is ezt olvassa). */
  title: string
  /**
   * modal:  középre igazított ablak
   * sheet:  jobbról becsúszó panel
   * dialog: egy másik ablak FÖLÖTT megnyíló kisebb ablak
   */
  variant?: OverlayVariant
  /** A panel szélessége (Tailwind `max-w-…` osztály). */
  widthClass?: string
  children: ReactNode
}

const BACKDROP: Record<OverlayVariant, string> = {
  modal: 'z-[60] grid place-items-center bg-black/70 p-4',
  dialog: 'z-[70] grid place-items-center bg-black/70 p-4',
  sheet: 'z-[60] flex justify-end bg-black/60',
}

const PANEL: Record<OverlayVariant, string> = {
  modal: 'box relative w-full bg-card p-5 text-card-foreground zoom-in-95',
  dialog: 'box relative w-full bg-card p-5 text-card-foreground zoom-in-95',
  sheet: 'relative h-full w-full overflow-y-auto border-l-[3px] border-foreground bg-card p-5 text-card-foreground slide-in-from-right',
}

const DEFAULT_WIDTH: Record<OverlayVariant, string> = { modal: 'max-w-lg', dialog: 'max-w-md', sheet: 'max-w-md' }

/**
 * AZ ÖSSZES FELUGRÓ ABLAK EGY KOMPONENSBEN: belépő és kilépő animáció, Esc zár (csak a legfelsőt),
 * a háttérre kattintás zár, a lap nem görgethető mögötte, és bezáráskor a fókusz oda tér vissza, ahonnan nyílt.
 *
 *   <Overlay open={open} onClose={() => setOpen(false)} title="Create club">…</Overlay>
 *   <Overlay variant="sheet" … />
 */
export function Overlay({ open, onClose, title, variant = 'modal', widthClass, children }: OverlayProps) {
  const [mounted, setMounted] = useState(open)
  const panel = useRef<HTMLDivElement>(null)
  // A legfrissebb onClose-t egy ref-ben tartjuk, hogy az Esc-figyelő ne iratkozzon újra minden rajzoláskor
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  // Kilépéskor a panel még EXIT_MS-ig a DOM-ban marad, hogy le tudjon játszódni az animáció
  useEffect(() => {
    if (open) {
      setMounted(true)
      return
    }
    const t = setTimeout(() => setMounted(false), EXIT_MS)
    return () => clearTimeout(t)
  }, [open])

  useEffect(() => {
    if (!open) return
    const id = pushOverlay()
    lockScroll(document.body)
    const previous = document.activeElement as HTMLElement | null
    panel.current?.focus()

    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !isTopOverlay(id)) return
      e.stopPropagation()
      closeRef.current()
    }
    window.addEventListener('keydown', onKey)

    return () => {
      window.removeEventListener('keydown', onKey)
      removeOverlay(id)
      unlockScroll(document.body)
      previous?.focus?.()
    }
  }, [open])

  if (!mounted || typeof document === 'undefined') return null

  return createPortal(
    <div
      className={cn('fixed inset-0 duration-200', BACKDROP[variant], open ? 'animate-in fade-in' : 'animate-out fade-out')}
      onClick={onClose}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'outline-none duration-200',
          PANEL[variant],
          widthClass ?? DEFAULT_WIDTH[variant],
          open ? 'animate-in' : 'animate-out fade-out',
        )}
      >
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="box-sm press absolute -right-3 -top-3 z-10 grid size-9 place-items-center bg-warning font-black text-primary-foreground"
        >
          ✕
        </button>
        <h2 className="display text-2xl">{title}</h2>
        <div className="mt-4">{children}</div>
      </div>
    </div>,
    document.body,
  )
}