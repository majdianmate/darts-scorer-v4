import type { RealtimeChannel } from '@supabase/supabase-js'
import { supabase } from '#/lib/supabase'

/** Egy beérkezett jelzés. A `payload` formája a küldőtől függ (a klub / barát triggereknél `{ table, op, id }`). */
export interface RealtimeMessage {
  topic: string
  event: string
  payload: unknown
}

export interface Listener {
  onMessage: (message: RealtimeMessage) => void
  /** A kapcsolat megszakadt és újra felépült: közben jöhettek változások, amiket nem láttunk, tölts újra. */
  onResync?: () => void
}

interface Entry {
  channel: RealtimeChannel
  listeners: Set<Listener>
  /** Volt-e már sikeres csatlakozás (a következő már újracsatlakozás). */
  joined: boolean
}

const entries = new Map<string, Entry>()
let authBound = false

/** A privát csatornákhoz a felhasználó tokenje kell: belépéskor és minden tokenváltáskor átadjuk a realtime kliensnek. */
async function applyAuth() {
  const { data } = await supabase.auth.getSession()
  await supabase.realtime.setAuth(data.session?.access_token ?? null)
}

function bindAuthOnce() {
  if (authBound) return
  authBound = true
  supabase.auth.onAuthStateChange((event) => {
    if (event === 'SIGNED_OUT') {
      for (const [, e] of entries) void supabase.removeChannel(e.channel)
      entries.clear()
      return
    }
    void applyAuth()
  })
}

function open(topic: string): Entry {
  const channel = supabase.channel(topic, { config: { private: true } })
  const entry: Entry = { channel, listeners: new Set(), joined: false }

  channel.on('broadcast', { event: '*' }, (msg) => {
    const message: RealtimeMessage = { topic, event: msg.event, payload: msg.payload }
    for (const l of entry.listeners) l.onMessage(message)
  })

  void applyAuth().then(() => {
    if (entries.get(topic) !== entry) return // közben leiratkoztak
    channel.subscribe((status, err) => {
      if (status === 'SUBSCRIBED') {
        if (entry.joined) for (const l of entry.listeners) l.onResync?.()
        entry.joined = true
      } else if (import.meta.env.DEV && (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT')) {
        console.warn(`[realtime] ${topic}: ${status}`, err?.message ?? '')
      }
    })
  })
  return entry
}

/**
 * Feliratkozás egy csatornára. Ugyanarra a csatornára többen is feliratkozhatnak: egy kapcsolat van, az utolsó
 * leiratkozó zárja. Visszaadja a leiratkozó függvényt.
 */
export function subscribe(topic: string, listener: Listener): () => void {
  bindAuthOnce()
  let entry = entries.get(topic)
  if (!entry) {
    entry = open(topic)
    entries.set(topic, entry)
  }
  entry.listeners.add(listener)

  return () => {
    const e = entries.get(topic)
    if (!e) return
    e.listeners.delete(listener)
    if (e.listeners.size === 0) {
      entries.delete(topic)
      void supabase.removeChannel(e.channel)
    }
  }
}