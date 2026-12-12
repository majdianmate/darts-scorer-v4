import { useMemo, useRef } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useSession } from '#/features/auth/hooks/use-session'
import { useClubs } from '#/features/clubs/hooks/use-clubs'
import { clubKeys } from '#/features/clubs/lib/query-keys'
import { friendKeys } from '#/features/friends/lib/query-keys'
import { topic } from '#/lib/realtime/topics'
import { useTopics } from '#/lib/realtime/use-topics'
import { betKeys } from '#/features/bets/lib/query-keys'
import { walletKeys } from '#/features/wallet/lib/query-keys'

/** Melyik tábla változása melyik lekérdezéseket érvényteleníti. Új feature ide veszi fel a saját tábláit. */
const TABLE_KEYS: Record<string, readonly unknown[]> = {
  clubs: clubKeys.all,
  club_members: clubKeys.all,
  club_squads: clubKeys.all,
  club_squad_members: clubKeys.all,
  friendships: friendKeys.all,
  bets: betKeys.all,
  bet_entries: betKeys.all,
  currency_transactions: walletKeys.all,
}

/** Gyors egymásutáni jelzések (pl. egy klub törlése sok sort érint) egyetlen frissítésbe gyűlnek. */
const BATCH_MS = 60

/**
 * A bejelentkezett felhasználó realtime frissítései: a saját csatornája (meghívók, barátkérések) és a klubjai csatornái.
 * Egy jelzés CSAK az érintett lekérdezéseket frissíti, nem az egészet; kérdezgetés (polling) nincs.
 * Az `_authenticated` layout hívja egyszer.
 */
export function useRealtime() {
  const qc = useQueryClient()
  const { data: session } = useSession()
  const { data: clubs } = useClubs()
  const me = session?.user.id

  const topics = useMemo(
    () => [...(me ? [topic.user(me)] : []), ...(clubs ?? []).map((c) => topic.club(c.id))],
    [me, clubs],
  )

  const pending = useRef(new Map<string, readonly unknown[]>())
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const flush = () => {
    timer.current = null
    for (const queryKey of pending.current.values()) void qc.invalidateQueries({ queryKey })
    pending.current.clear()
  }
  const queue = (key: readonly unknown[]) => {
    pending.current.set(JSON.stringify(key), key)
    timer.current ??= setTimeout(flush, BATCH_MS)
  }

  useTopics(topics, {
    onMessage: ({ payload }) => {
      const table =
        typeof payload === 'object' && payload !== null && 'table' in payload
          ? String((payload as { table: unknown }).table)
          : null
      const key = table ? TABLE_KEYS[table] : undefined
      if (key) queue(key)
    },
    // Újracsatlakozás után bármi változhatott: minden érintett lekérdezés frissül
    onResync: () => {
      for (const key of Object.values(TABLE_KEYS)) queue(key)
    },
  })
}