/** A fogadások árazásának beállításai (egy helyen). */
export const PRICING = {
  /** Árrés: a szorzó a fair érték (1 / esély) 1/(1+margin)-e. */
  margin: 0.08,
  /** A bizonytalanság terhe (0–1): kevés adatnál a szorzó csökken (lásd predictions/lib/odds.ts). */
  loading: 0.5,
  /** A legnagyobb szorzó. */
  maxOdds: 12,
  /** Ajánlási sáv: ezen kívül (túl ritka / túl biztos) nem lehet fogadni. */
  band: { min: 0.05, max: 0.9 },
  /** Ennyi meccs kell egy játékostól, hogy a statisztikai piacokat kapja (a győztes és a legek enélkül is mennek). */
  /** Ennyi meccs alatt az értékelés jelzi, hogy kevés az adat (a piac attól még nyitott). */
  minMatches: 5,
  /** Szimuláció mérete: húzások × meccsek húzásonként (kör szintű / csak legek). */
  full: { draws: 100, perDraw: 400 },
  legsOnly: { draws: 200, perDraw: 500 },
  /** Hány meccs adatából számolunk játékosonként, és mindenkiéből (az átlag-játékoshoz). */
  history: 100,
  populationMatches: 400,
  /** Az ELO-ból induló leg-esély "mintaszáma" (ha nincs meccs-története a párnak): mennyire biztos az ELO-becslés. */
  eloStrength: 12,
} as const
