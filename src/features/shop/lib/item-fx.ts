import type { ComponentType } from 'react'

/**
 * Az EGYEDI MEGVALÓSÍTÁSÚ tételek (victory effekt, belépő, pontszám-kijelzés) a saját fájljukban hordozzák a rajzolásukat:
 * a teljes jelenetet (`Scene`: a díszek ÉS a név megjelenítése) és a saját CSS-üket (`css`, sztring: az overlay <style>-ként teszi ki, amikor megjelenik).
 * Az osztály- és keyframe-neveket prefixeld az item nevével, mert a CSS globális.
 */

/** Amit a keret (az overlay) átad a jelenetnek. */
export interface SceneProps {
  /** A nevezett játékos / csapat neve. */
  title: string
  subtitle?: string
  /** A csapat színe. */
  color: string
  /** Mozgáscsökkentés: az animált díszeket ne rajzold ki, csak a feliratot. */
  reduced: boolean
}

/**
 * Victory effekt: a meccs végén a nyertes bevonulása. A keret (`components/victory/victory-overlay.tsx`) csak az időzítést, az Esc-et, a gyökeret
 * és a `<style>`-t adja; a jelenet MINDEN részét az item rajzolja (`Scene`), a nevet is. Közös építőelemek: `components/victory/victory-parts.tsx`
 * (`Dim`, `Backdrop`, `Stamp`), ezeket használhatod, vagy lecserélheted a sajátodra.
 */
export interface VictoryFxSpec {
  /** Az item saját CSS-e. A közös rész: `components/victory/victory-fx.css`. */
  css: string
  /** A jelenet (háttér, részecskék, a név megjelenítése). */
  Scene: ComponentType<SceneProps>
  /** A bélyeg becsapódásának késése (ms): az effekt saját mozdulatai után érkezik (`--vf-delay`). */
  delay: number
  /** Fix bélyegszín (`--vf-c`); nélküle a nyertes csapat színe. */
  stamp?: string
  /** Extra osztály az effekt gyökerén (a CSS-ben erre lehet hivatkozni, pl. `vf-gold`). */
  rootClass?: string
}

/**
 * Belépő animáció: a meccs elején a játékos bevonulása. A keret (`components/entrance/entrance-overlay.tsx`) csak az időzítést, az Esc-et,
 * a gyökeret és a `<style>`-t adja; a jelenet MINDEN részét az item rajzolja (`Scene`), a nevet is. Közös építőelemek:
 * `components/entrance/entrance-parts.tsx` (`Dim`, `Plate`), ezeket használhatod, vagy lecserélheted a sajátodra.
 */
export interface EntranceFxSpec {
  /** Az item saját CSS-e; a gyökér `en-fx-<id>` osztályára lehet hivatkozni (színek: `--en-*` változók). */
  css: string
  Scene: ComponentType<SceneProps>
}

/** A pontszám-kijelzés részecskéi (a CSS-ben: `components/score-display/score-display.css`). */
export type Particle = 'confetti' | 'dust' | 'snow' | 'embers' | 'sparks' | 'lines' | 'rings' | 'rays'

export interface ScoreCfg {
  /** Meddig látszik (ms). */
  ms: number
  /** A háttér sötétítése (0–1). */
  dim: number
  particles?: Particle
  /** A részecskék száma: 'score' = annyi, ahány pontot dobtak (legfeljebb MAX_PARTICLES), vagy fix szám. */
  count?: 'score' | number
  /** Fehér felvillanás a kezdetén (villám). */
  flash?: boolean
}

/** Pontszám-kijelzés: a szám saját stílusa (`.sd-num[data-v='<art.variant>']`) és a beállításai. */
export interface ScoreFxSpec {
  css: string
  cfg: ScoreCfg
}

export type ItemFx = VictoryFxSpec | EntranceFxSpec | ScoreFxSpec
