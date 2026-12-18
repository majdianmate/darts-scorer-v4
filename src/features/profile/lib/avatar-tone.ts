/** A név kezdőbetűi (legfeljebb kettő), pl. "Majdián Máté" → "MM". Üres névnél "?". */
export const initials = (name: string): string =>
    name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join('') || '?'
  
  const TONES = ['#5EEAD4', '#FDA4AF', '#F0ABFC', '#7DD3FC', '#86EFAC', '#FDBA74', '#F9A8D4', '#93C5FD']
  
  /** Névből számolt, stabil pasztellszín a monogram hátterének: ugyanaz a név mindig ugyanazt a színt adja. */
  export function avatarTone(name: string): string {
    let hash = 0
    for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
    return TONES[hash % TONES.length]!
  }