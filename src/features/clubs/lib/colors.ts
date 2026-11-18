/** A klubszín-választó 10 színe (hex, ezt tárolja az adatbázis). */
export const CLUB_COLORS = ['#0D9488', '#2DD4BF', '#F59E0B', '#1F2937', '#0EA5E9', '#6366F1', '#EC4899', '#84CC16', '#F97316', '#64748B'] as const
export const DEFAULT_CLUB_COLOR = CLUB_COLORS[0]

/** Olvasható szövegszín egy háttérszínhez (fekete vagy fehér). */
export function onColor(hex: string): string {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex)
  if (!m) return '#fff'
  const n = parseInt(m[1], 16)
  const lum = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return lum > 0.6 ? '#1F2937' : '#fff'
}

export const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?'

const TONES = ['#5EEAD4', '#FDA4AF', '#F0ABFC', '#7DD3FC', '#86EFAC', '#FDBA74', '#F9A8D4', '#93C5FD']
/** Névből számolt, stabil pasztell avatárszín (sötét monogrammal). */
export function avatarTone(name: string): string {
  let h = 0
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return TONES[h % TONES.length]!
}
