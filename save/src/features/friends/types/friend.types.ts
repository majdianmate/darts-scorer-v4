import type { UserType } from '#/features/auth/types/user.types'

/** A másik felhasználó nyilvános adatai (csak ennyit ad ki az adatbázis). */
export type FriendUser = Pick<UserType, 'id' | 'name' | 'displayName' | 'username' | 'image'>

/** Egy sor a listákban. requestId = a kapcsolat azonosítója (elfogadáshoz, elutasításhoz, visszavonáshoz). */
export interface FriendEntry {
  requestId: string
  user: FriendUser
  createdAt: Date
}

/** Viszonyom a keresési találathoz. */
export type Relation = 'none' | 'friends' | 'sent' | 'received'

export interface SearchResult {
  requestId: string | null
  user: FriendUser
  relation: Relation
}

export type FriendErrorCode =
  | 'SELF'
  | 'NOT_FOUND'
  | 'ALREADY_SENT'      // már küldtél neki kérést
  | 'ALREADY_RECEIVED'  // ő már küldött neked kérést
  | 'ALREADY_FRIENDS'
  | 'BLOCKED_BY_YOU'    // te tiltottad le őt
  | 'CANNOT_SEND'       // ő tiltott le téged (szándékosan nem árulja el)
  | 'UNAUTHENTICATED'
  | 'UNKNOWN'
