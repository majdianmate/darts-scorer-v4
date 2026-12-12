import { prisma } from '#/db'
import { MatchError } from '../errors/match-error'

/**
 * Hozzáférés egy meccshez:
 *  - `view`: a meccs létrehozója, játékosa vagy (klub-meccsnél) a klub elfogadott tagja láthatja
 *  - `score`: kört beírni / visszavonni csak a létrehozó és a játékosok tudnak
 * Aki nem láthatja, annak a meccs nem létezik (NOT_FOUND), így az azonosító nem árul el semmit.
 * Visszaadja, hogy a felhasználó dobhat-e (`canScore`).
 */
export async function requireMatchAccess(matchId: string, me: string, need: 'view' | 'score'): Promise<{ canScore: boolean }> {
  const m = await prisma.match.findUnique({
    where: { id: matchId },
    select: { clubId: true, createdById: true, players: { where: { userId: me }, select: { id: true }, take: 1 } },
  })
  if (!m) throw new MatchError('NOT_FOUND')

  const canScore = m.createdById === me || m.players.length > 0
  let canView = canScore
  if (!canView && m.clubId) {
    const member = await prisma.clubMember.findFirst({ where: { clubId: m.clubId, userId: me, status: 'ACCEPTED' }, select: { id: true } })
    canView = !!member
  }

  if (!canView) throw new MatchError('NOT_FOUND')
  if (need === 'score' && !canScore) throw new MatchError('FORBIDDEN')
  return { canScore }
}