import type { ReactNode } from 'react'
import { create } from 'zustand'

export interface IslandItem {
  id: string
  /** A sziget tartalma. Ez egy sima React komponens lehet, tetszőleges paraméterekkel. */
  render: (ctx: { close: () => void }) => ReactNode
  /** ms. Ha nincs megadva, magától nem tűnik el (pl. folyamatban lévő meccs). */
  duration?: number
  /** Nagyobb szám = előbb jelenik meg a sorban. */
  priority?: number
}

interface IslandState {
  current: IslandItem | null
  queue: IslandItem[]
  show: (item: Omit<IslandItem, 'id'> & { id?: string }) => string
  close: (id?: string) => void
}

export const useIslandStore = create<IslandState>((set, get) => ({
  current: null,
  queue: [],

  show: (input) => {
    const item: IslandItem = { ...input, id: input.id ?? crypto.randomUUID() }
    const { current, queue } = get()

    // Ugyanaz az id → lecseréli a meglévőt (pl. folyamatosan frissülő időzítő)
    if (current?.id === item.id) { set({ current: item }); return item.id }

    if (!current) set({ current: item })
    else if ((item.priority ?? 0) > (current.priority ?? 0)) set({ current: item, queue: [current, ...queue] })
    else set({ queue: [...queue, item].sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0)) })
    return item.id
  },

  close: (id) => {
    const { current, queue } = get()
    if (id && current?.id !== id) return set({ queue: queue.filter((q) => q.id !== id) })
    set({ current: queue[0] ?? null, queue: queue.slice(1) })
  },
}))

/** Komponensen kívülről is hívható: island.show(...) */
export const island = {
  show: useIslandStore.getState().show,
  close: useIslandStore.getState().close,
}