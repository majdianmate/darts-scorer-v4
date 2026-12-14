import { useQuery } from '@tanstack/react-query'
import { getCosmetics } from '../services/get-cosmetics.service'
import { getItem } from '../lib/catalog'
import { shopKeys } from '../lib/query-keys'
import type { Equipped, ShopItem } from '../lib/types'

const WAIT_MS = 20
const CHUNK = 100

interface Waiter { id: string; resolve: (e: Equipped) => void; reject: (e: unknown) => void }
let queue: Waiter[] = []
let timer: ReturnType<typeof setTimeout> | undefined

async function flush() {
  const batch = queue
  queue = []
  timer = undefined
  const ids = [...new Set(batch.map((w) => w.id))]
  const found: Record<string, Equipped> = {}
  try {
    for (let i = 0; i < ids.length; i += CHUNK) Object.assign(found, await getCosmetics({ data: { ids: ids.slice(i, i + CHUNK) } }))
    for (const w of batch) w.resolve(found[w.id] ?? {})
  } catch (e) {
    for (const w of batch) w.reject(e)
  }
}

/** Az egy időben megjelenő avatarok kérései egyetlen szerverhívásba gyűlnek (egy képernyőn akár 30 avatar is lehet). */
export function loadCosmetics(id: string): Promise<Equipped> {
  return new Promise((resolve, reject) => {
    queue.push({ id, resolve, reject })
    timer ??= setTimeout(() => void flush(), WAIT_MS)
  })
}

/** Egy játékos felvett kozmetikumai; hiba vagy vendég esetén üres (az avatar keret nélkül jelenik meg). */
export function useCosmetics(userId: string | null | undefined): Equipped {
  const { data } = useQuery({
    queryKey: shopKeys.cosmetics(userId ?? ''),
    queryFn: () => loadCosmetics(userId as string),
    enabled: !!userId,
    staleTime: 5 * 60_000,
    retry: false,
  })
  return data ?? {}
}

/** A játékos felvett avatar-kerete (nincs = undefined). */
export function useEquippedFrame(userId: string | null | undefined): ShopItem | undefined {
  const { frame } = useCosmetics(userId)
  return frame ? getItem(frame) : undefined
}

/** A játékos felvett címkéje a név alá (nincs = undefined). */
export function useEquippedTag(userId: string | null | undefined): ShopItem | undefined {
  const { tag } = useCosmetics(userId)
  return tag ? getItem(tag) : undefined
}
