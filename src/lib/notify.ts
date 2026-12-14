export type ToastKind = 'success' | 'error' | 'info'

export interface Toast {
  id: number
  kind: ToastKind
  message: string
}

/** Egyszerre ennyi értesítés látszik; az újabb kiszorítja a legrégebbit. */
const MAX_VISIBLE = 4
/** Meddig marad látható (ms). A hiba tovább, hogy el lehessen olvasni. */
const DURATION: Record<ToastKind, number> = { success: 3500, info: 3500, error: 6000 }

const EMPTY: readonly Toast[] = []
let toasts: readonly Toast[] = EMPTY
let nextId = 1
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

/** Az értesítések tárolója. A `<Toaster />` ezt olvassa (useSyncExternalStore); máshol nem kell közvetlenül használni. */
export const toastStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => void listeners.delete(listener)
  },
  getSnapshot: (): readonly Toast[] => toasts,
  getServerSnapshot: (): readonly Toast[] => EMPTY,
  dismiss(id: number) {
    if (!toasts.some((t) => t.id === id)) return
    toasts = toasts.filter((t) => t.id !== id)
    emit()
  },
  clear() {
    toasts = EMPTY
    emit()
  },
}

function push(kind: ToastKind, message: string) {
  // Ugyanaz az üzenet nem jelenik meg kétszer egymás alatt (pl. gyors, ismételt kattintásnál)
  if (toasts.some((t) => t.kind === kind && t.message === message)) return
  const id = nextId++
  toasts = [...toasts, { id, kind, message }].slice(-MAX_VISIBLE)
  emit()
  setTimeout(() => toastStore.dismiss(id), DURATION[kind])
}

/** Az egész app értesítései egy helyen: `notify.success('Saved!')`. */
export const notify = {
  success: (message: string) => push('success', message),
  error: (message: string) => push('error', message),
  info: (message: string) => push('info', message),
}