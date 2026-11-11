export interface LivePlayer {
  name: string
  remaining: number
  throwing: boolean
}

export interface LiveMatch {
  /** pl. "501 · FIRST TO 3" */
  label: string
  players: [LivePlayer, LivePlayer]
  legs: [number, number]
}

/**
 * Az éppen futó meccs. A meccsrendszer még nincs kész, ezért most mindig null
 * (a sidebar az üres "NO LIVE MATCH" állapotot mutatja). Később ide kerül a valódi adat.
 */
export function useLiveMatch(): LiveMatch | null {
  return null
}
