import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useCurrentUser } from '#/features/auth/hooks/use-current-user'
import { useClubs } from '#/features/clubs/hooks/use-clubs'
import { acceptedMembers, memberName } from '#/features/clubs/lib/club-view'
import { useFriends } from '#/features/friends/hooks/use-friends'
import type { MatchKind } from '../lib/new-match-draft'
import { matchKeys } from '../lib/query-keys'
import type { Candidate } from '../lib/teams'
import { getCandidateProfiles } from '../services/get-candidate-profiles.service'

/**
 * A választható játékosok a meccs forrása szerint:
 *  - klub: a kiválasztott klub elfogadott tagjai (a vendég tagok is)
 *  - barátok: te + az elfogadott barátaid
 * Mindegyikhez a szerverről jön a saját színe és az ELO-ja.
 */
export function useCandidates(kind: MatchKind, clubId: string | null) {
  const clubs = useClubs()
  const friends = useFriends()
  const { authUser, profile } = useCurrentUser()

  const base = useMemo<Candidate[]>(() => {
    if (kind === 'CLUB') {
      const club = clubs.data?.find((c) => c.id === clubId)
      if (!club) return []
      return acceptedMembers(club).map((m) => ({
        key: m.id,
        memberId: m.id,
        name: memberName(m) || 'Player',
        image: m.user?.image ?? null,
        isGuest: !m.user,
        isMe: m.id === club.myMemberId,
      }))
    }
    const me: Candidate[] = authUser
      ? [{ key: authUser.id, userId: authUser.id, name: profile?.displayName ?? profile?.name ?? 'Me', image: profile?.image ?? null, isGuest: false, elo: profile?.elo ?? null, isMe: true }]
      : []
    const others: Candidate[] = (friends.data ?? []).map((f) => ({
      key: f.user.id,
      userId: f.user.id,
      name: f.user.displayName ?? f.user.name,
      image: f.user.image ?? null,
      isGuest: false,
    }))
    return [...me, ...others]
  }, [kind, clubId, clubs.data, friends.data, authUser, profile])

  const ids = useMemo(
    () => ({
      userIds: base.flatMap((c) => (c.userId ? [c.userId] : [])).sort(),
      memberIds: base.flatMap((c) => (c.memberId && !c.isGuest ? [c.memberId] : [])).sort(),
    }),
    [base],
  )
  const profiles = useQuery({
    queryKey: matchKeys.candidateProfiles(ids),
    queryFn: () => getCandidateProfiles({ data: ids }),
    enabled: ids.userIds.length + ids.memberIds.length > 0,
    staleTime: 60_000,
  })

  const candidates = useMemo<Candidate[]>(
    () =>
      base.map((c) => {
        const p = (c.userId ? profiles.data?.users[c.userId] : undefined) ?? (c.memberId ? profiles.data?.members[c.memberId] : undefined)
        return p ? { ...c, color: p.color, elo: p.elo ?? c.elo ?? null } : c
      }),
    [base, profiles.data],
  )

  const byKey = useMemo(() => new Map(candidates.map((c) => [c.key, c])), [candidates])
  const isLoading = kind === 'CLUB' ? clubs.isPending : friends.isPending

  return { candidates, byKey, isLoading }
}