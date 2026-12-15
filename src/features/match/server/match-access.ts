import { prisma } from '#/db'
import { MatchError } from '../errors/match-error'

/**
 * Hozzáférés egy meccshez:
 *  - `view`: a meccs létrehozója, játékosa, (klub-meccsnél) a klub elfogadott tagja, vagy bármelyik admin láthatja
 *  - `score`: kört beírni / visszavonni csak a létrehozó, a játékosok és az admin tud
 * Aki nem láthatja, annak a meccs nem létezik (NOT_FOUND), így az azonosító nem árul el semmit.
 * Visszaadja, hogy a felhasználó dobhat-e (`canScore`).
 */
export async function requireMatchAccess(matchId: string, me: string, need: 'view' | 'score'): Promise<{ canScore: boolean }> {
  const [m, user] = await Promise.all([
    prisma.match.findUnique({
      where: { id: matchId },
      select: { clubId: true, createdById: true, players: { where: { userId: me }, select: { id: true }, take: 1 } },
    }),
    prisma.user.findUnique({ where: { id: me }, select: { isAdmin: true } }),
  ])
  if (!m) throw new MatchError('NOT_FOUND')

  // Az admin minden meccset lát és írhat (a szerver dönti el, a kliens csak a `canScore`-t kapja meg)
  const canScore = !!user?.isAdmin || m.createdById === me || m.players.length > 0
  let canView = canScore
  if (!canView && m.clubId) {
    const member = await prisma.clubMember.findFirst({ where: { clubId: m.clubId, userId: me, status: 'ACCEPTED' }, select: { id: true } })
    canView = !!member
  }

  if (!canView) throw new MatchError('NOT_FOUND')
  if (need === 'score' && !canScore) throw new MatchError('FORBIDDEN')
  return { canScore }
}