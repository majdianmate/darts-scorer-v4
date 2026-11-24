export interface Progress {
    /** Megnyert legek az aktuális szettben (szett nélkül: az egész meccsen). */
    legsInSet: Map<string, number>
    /** Megnyert szettek. */
    setsWon: Map<string, number>
    setNumber: number
    /** A meccs győztese, ha már eldőlt. */
    winnerTeamId: string | null
  }
  
  /** A legek sorából újrajátssza az állást: szett nélkül `legsToWin` leg a meccs, szettel `setsToWin` szett. */
  export function progress(legs: { number: number; winnerTeamId: string | null }[], legsToWin: number, setsToWin: number | null): Progress {
    const legsInSet = new Map<string, number>()
    const setsWon = new Map<string, number>()
    let setNumber = 1
    let winnerTeamId: string | null = null
  
    for (const l of [...legs].sort((a, b) => a.number - b.number)) {
      const w = l.winnerTeamId
      if (!w) continue
      legsInSet.set(w, (legsInSet.get(w) ?? 0) + 1)
      if ((legsInSet.get(w) ?? 0) < legsToWin) continue
  
      if (setsToWin === null) { winnerTeamId = w; break }
      setsWon.set(w, (setsWon.get(w) ?? 0) + 1)
      legsInSet.clear()
      setNumber++
      if ((setsWon.get(w) ?? 0) >= setsToWin) { winnerTeamId = w; break }
    }
    return { legsInSet, setsWon, setNumber, winnerTeamId }
  }