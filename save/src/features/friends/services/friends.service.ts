import { supabase } from '#/lib/supabase'
import { mapFriendError } from '../errors'
import type { FriendEntry, FriendUser, Relation, SearchResult } from '../types/friend.types'

// Minden művelet egy SQL függvény (lásd friendships.sql): a szabályokat az adatbázis kényszeríti ki.
async function rpc<T>(fn: string, args?: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args)
  if (error) throw mapFriendError(error)
  return data as T
}

interface Row {
  request_id: string | null
  id: string
  name: string
  display_name: string
  username: string
  image: string | null
  created_at?: string
  relation?: Relation
}

const toUser = (r: Row): FriendUser => ({ id: r.id, name: r.name, displayName: r.display_name, username: r.username, image: r.image })
const toEntry = (r: Row): FriendEntry => ({ requestId: r.request_id!, user: toUser(r), createdAt: new Date(r.created_at!) })

// ── Listák ──────────────────────────────────────────────
export const listFriends = async () => (await rpc<Row[]>('friend_list')).map(toEntry)
export const listIncoming = async () => (await rpc<Row[]>('friend_incoming')).map(toEntry)
export const listOutgoing = async () => (await rpc<Row[]>('friend_outgoing')).map(toEntry)
export const listBlocked = async () => (await rpc<Row[]>('friend_blocked')).map(toEntry)

export async function searchUsers(term: string): Promise<SearchResult[]> {
  const rows = await rpc<Row[]>('friend_search', { term })
  return rows.map((r) => ({ requestId: r.request_id, user: toUser(r), relation: r.relation ?? 'none' }))
}

// ── Műveletek ───────────────────────────────────────────
export const sendRequest = (userId: string) => rpc<void>('friend_send_request', { target: userId })
export const acceptRequest = (requestId: string) => rpc<void>('friend_accept', { request_id: requestId })
export const declineRequest = (requestId: string) => rpc<void>('friend_decline', { request_id: requestId })
export const cancelRequest = (requestId: string) => rpc<void>('friend_cancel', { request_id: requestId })
export const removeFriend = (userId: string) => rpc<void>('friend_remove', { other: userId })
export const blockUser = (userId: string) => rpc<void>('friend_block', { other: userId })
export const unblockUser = (userId: string) => rpc<void>('friend_unblock', { other: userId })
