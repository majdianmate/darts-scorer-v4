/** Rangsor: GUEST < MEMBER < CAPTAIN < LEADER */
export type ClubRole = 'GUEST' | 'MEMBER' | 'CAPTAIN' | 'LEADER'

export const SQUAD_ICONS = ['dart', 'bullseye', 'crown', 'flame', 'bolt', 'skull', 'star', 'shield', 'trophy', 'target', 'rocket', 'ghost'] as const
export type SquadIcon = (typeof SQUAD_ICONS)[number]

/** A kártyákon látszó rövid tag-előnézet (az első 5 tag). */
export interface MemberPreview { memberId: string; name: string; image: string | null; isGuest: boolean }
/** A kártyákon látszó csapat-chip. */
export interface SquadChip { id: string; name: string; icon: SquadIcon | null; color: string }

export interface Club {
  id: string
  name: string
  banner: string | null
  icon: string | null
  color: string
  myRole: ClubRole
  myMemberId: string
  memberCount: number
  squadCount: number
  memberPreviews: MemberPreview[]
  squads: SquadChip[]
  createdAt: Date
  updatedAt: Date
}

export interface ClubMember {
  memberId: string
  /** null = vendég (nincs fiókja) */
  userId: string | null
  role: ClubRole
  isGuest: boolean
  name: string
  username: string | null
  image: string | null
  /** Csak vendégeknél, és csak kapitány/vezető vagy a felvevő látja. */
  joinCode: string | null
  squadIds: string[]
  joinedAt: Date
}

export interface ClubSquad {
  id: string
  clubId: string
  name: string
  icon: SquadIcon | null
  color: string
  /** ClubMember.memberId értékek */
  memberIds: string[]
  createdAt: Date
}

/** Nekem küldött meghívó (Invites → INCOMING). memberId = az elfogadáshoz/elutasításhoz. */
export interface ClubInvite {
  memberId: string
  clubId: string
  clubName: string
  clubBanner: string | null
  clubIcon: string | null
  clubColor: string
  memberCount: number
  invitedById: string | null
  invitedByName: string | null
  invitedByUsername: string | null
  invitedByImage: string | null
  createdAt: Date
}

/** Általam küldött, még függő meghívó (Invites → SENT), minden klubomban. */
export interface SentClubInvite {
  memberId: string
  clubId: string
  clubName: string
  userId: string
  name: string
  username: string
  image: string | null
  createdAt: Date
}

/** Egy klub függő meghívói (Member Manager → INVITED). */
export interface PendingClubInvite {
  memberId: string
  userId: string
  name: string
  username: string
  image: string | null
  invitedById: string | null
  invitedByName: string | null
  /** A küldő, kapitány vagy vezető visszavonhatja. */
  canWithdraw: boolean
  createdAt: Date
}

/** Globális keresés találata (meghíváshoz). */
export interface ClubUserHit { id: string; name: string; displayName: string; username: string; image: string | null; isFriend: boolean }

export interface NewGuest { memberId: string; joinCode: string }

export interface CreateClubInput {
  name: string
  color: string
  banner?: File | null
  /** Meghívandó felhasználók id-i (barát vagy keresésből választott bárki) */
  userIds?: string[]
  guestNames?: string[]
}
export interface CreateClubResult {
  clubId: string
  /** A klub létrejött, de a banner feltöltése nem sikerült. */
  bannerFailed: boolean
  /** A feltöltési hiba üzenete (pl. hiányzó bucket vagy policy). */
  bannerError?: string
  /** Azok a vendégnevek, amiket nem sikerült felvenni. */
  failedGuests: string[]
}

/** Részleges módosítás: csak a megadott mezők változnak. banner: File = csere, null = törlés. */
export interface UpdateClubInput {
  id: string
  name?: string
  color?: string
  banner?: File | null
}

export interface SquadInput {
  name: string
  color: string
  icon: SquadIcon | null
  memberIds: string[]
}
export interface UpdateSquadInput { id: string; name?: string; color?: string; icon?: SquadIcon | null; memberIds?: string[] }

export type ClubErrorCode =
  | 'UNAUTHENTICATED' | 'NOT_FOUND' | 'FORBIDDEN'
  | 'INVALID_NAME' | 'INVALID_COLOR' | 'INVALID_BANNER' | 'INVALID_ICON' | 'INVALID_ID' | 'INVALID_MEMBER' | 'INVALID_CODE' | 'INVALID_FILE'
  | 'CLUB_LIMIT' | 'LIMIT_REACHED'
  | 'NOT_FRIENDS' | 'CANNOT_INVITE' | 'SELF' | 'ALREADY_MEMBER' | 'ALREADY_INVITED' | 'NOT_ACCEPTED'
  | 'IS_GUEST' | 'ALREADY_CAPTAIN' | 'NOT_CAPTAIN' | 'IS_LEADER'
  | 'NO_CHANGES' | 'NAME_TAKEN' | 'ALREADY_IN_SQUAD' | 'NOT_IN_SQUAD'
  | 'UPLOAD_FAILED'
  | 'UNKNOWN'
