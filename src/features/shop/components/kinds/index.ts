import type { ItemType } from '../../lib/kinds'
import type { KindUi } from './define-ui'
import { boostUi } from './boost'
import { entranceUi } from './entrance'
import { flightUi } from './flight'
import { frameUi } from './frame'
import { scoreFxUi } from './score-fx'
import { shieldUi } from './shield'
import { tagUi } from './tag'
import { themeUi } from './theme'
import { throwSoundUi } from './throw-sound'
import { victoryFxUi } from './victory-fx'

/**
 * A TÍPUSOK MEGJELENÉSE. A `Record<ItemType, …>` miatt új típusnál (lib/kinds/index.ts) a TypeScript addig hibát jelez,
 * amíg ide nem kerül a hozzá tartozó UI.
 */
export const KIND_UI: Record<ItemType, KindUi> = {
  frame: frameUi,
  tag: tagUi,
  flight: flightUi,
  scoreFx: scoreFxUi,
  victoryFx: victoryFxUi,
  entrance: entranceUi,
  throwSound: throwSoundUi,
  theme: themeUi,
  shield: shieldUi,
  boost: boostUi,
}