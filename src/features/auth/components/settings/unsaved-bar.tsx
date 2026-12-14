import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { RotateCcw, Save } from 'lucide-react'
import { cn } from '#/lib/utils'
import { btn } from './layout'

interface UnsavedBarProps { show: boolean; pending: boolean; onReset: () => void; onSave: () => void }

/** Alul becsúszó, hazard-csíkos sáv, ha a profil módosult. Kilépéskor is animált. */
export function UnsavedBar({ show, pending, onReset, onSave }: UnsavedBarProps) {
  const [mounted, setMounted] = useState(show)
  useEffect(() => {
    if (show) { setMounted(true); return }
    const t = setTimeout(() => setMounted(false), 230)
    return () => clearTimeout(t)
  }, [show])
  if (!mounted) return null

  return createPortal(
    <div role="region" aria-label="Unsaved changes"
      className={cn('st fixed bottom-5 left-1/2 z-40 w-[min(92vw,640px)] -translate-x-1/2', show ? 'st-bar-in' : 'st-bar-out')}>
      <div className="st-hazard border-[3px] border-[var(--st-ink)] p-2 shadow-[var(--st-hard-lg)]">
        <div className="flex flex-wrap items-center gap-3 border-[3px] border-[var(--st-ink)] bg-warning px-4 py-2.5">
          <span aria-hidden className="size-2.5 bg-[var(--jet)]" />
          <p className="st-display flex-1 text-sm text-primary-foreground">You have unsaved changes</p>
          <button type="button" className={btn('plain', 'sm')} onClick={onReset} disabled={pending}><RotateCcw className="size-3.5" strokeWidth={3} /> Reset</button>
          <button type="button" className={btn('dark', 'sm')} onClick={onSave} disabled={pending}><Save className="size-3.5" strokeWidth={3} /> {pending ? 'Saving…' : 'Save'}</button>
        </div>
      </div>
    </div>
  , document.body)
}
