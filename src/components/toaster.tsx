import { useSyncExternalStore } from 'react'
import { cn } from '#/lib/utils'
import { toastStore, type ToastKind } from '#/lib/notify'

const TONE: Record<ToastKind, string> = {
  success: 'bg-primary text-primary-foreground',
  error: 'bg-destructive text-white',
  info: 'bg-card text-card-foreground',
}

const LABEL: Record<ToastKind, string> = { success: 'Done', error: 'Error', info: 'Info' }

/** Az értesítések helye. Egyszer, a gyökér-oldalban (`__root.tsx`) szerepel. */
export function Toaster() {
  const toasts = useSyncExternalStore(toastStore.subscribe, toastStore.getSnapshot, toastStore.getServerSnapshot)

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[min(24rem,calc(100vw-2rem))] flex-col gap-3"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role={t.kind === 'error' ? 'alert' : 'status'}
          className={cn(
            'box-sm pointer-events-auto flex items-start gap-3 px-4 py-3 duration-200 animate-in fade-in slide-in-from-right-8',
            TONE[t.kind],
          )}
        >
          <div className="min-w-0 flex-1">
            <p className="text-[10px] font-black uppercase tracking-widest opacity-70">{LABEL[t.kind]}</p>
            <p className="break-words font-bold leading-snug">{t.message}</p>
          </div>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={() => toastStore.dismiss(t.id)}
            className="-mr-1 grid size-6 shrink-0 place-items-center font-black leading-none opacity-70 hover:opacity-100"
          >
            ✕
          </button>
        </div>
      ))}
    </div>
  )
}