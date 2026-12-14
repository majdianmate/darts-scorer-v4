/**
 * A játékos játék-beállításai (kezdőpont, kiszálló, kéz). Egyelőre csak helyben tárolódik;
 * a meccs-rendszer bevezetésekor kerülhet az adatbázisba.
 */
export type StartScore = 301 | 501 | 701
export type Checkout = 'double' | 'straight'
export type Hand = 'left' | 'right'
export interface GamePrefs { start: StartScore; checkout: Checkout; hand: Hand | null }

const KEY = 'darts-game-prefs'

export function saveGamePrefs(prefs: GamePrefs) {
  try { localStorage.setItem(KEY, JSON.stringify(prefs)) } catch { /* nincs localStorage */ }
}

export function loadGamePrefs(): GamePrefs | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as GamePrefs) : null
  } catch { return null }
}
