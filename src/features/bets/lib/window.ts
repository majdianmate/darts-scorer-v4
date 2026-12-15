/** A fogadás ennyi ideig nyitva marad az első dobás után (hogy közben lehessen játszani). */
export const BET_WINDOW_MS = 3 * 60_000

/**
 * Lehet-e még fogadni a meccsre: amíg nem dobtak, igen; az első dobás után `BET_WINDOW_MS`-ig is.
 * `firstThrowAt` az első kör (seq = 1) időpontja.
 */
export function isBettingOpen(m: { status: string; version: number; firstThrowAt: Date | null }, now: Date = new Date()): boolean {
  if (m.status !== 'ONGOING') return false
  if (m.version === 0) return true
  if (!m.firstThrowAt) return false
  return now.getTime() - m.firstThrowAt.getTime() < BET_WINDOW_MS
}
