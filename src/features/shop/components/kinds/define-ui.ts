import type { ComponentType } from 'react'
import type { ShopItem } from '../../lib/types'

/** A kártya képén lévő kis sárga gomb (Preview / Listen): jobb alsó sarok. */
export const CARD_BUTTON =
  'mt-box-sm mt-press absolute bottom-2 right-2 z-10 inline-flex items-center gap-1 bg-warning px-2 py-1 text-[11px] font-black uppercase text-[#1F2937]'
/** Az item oldalon az előnézet alatti széles gomb. */
export const WIDE_BUTTON = 'mt-box-sm mt-press w-full bg-warning px-5 py-3 font-black uppercase text-[#1F2937]'

/**
 * EGY TÍPUS MEGJELENÉSE (UI oldal; az adat oldala: `lib/kinds/<típus>.ts`). Minden mező a típus fájljában él, a többi kód innen olvas.
 * Új képesség (pl. új gomb vagy panel) = új opcionális mező ide + a hely, ahol kirajzoljuk; a meglévő típusokhoz nem kell nyúlni.
 * FIGYELEM: a más komponenseket (pl. `TryOnButton`) csak a render-függvényben hivatkozd (`Action: (p) => <TryOnButton {...p} />`),
 * hogy ne legyen körkörös betöltés.
 */
export interface KindUi {
  /** A tétel képe a kártyán és az oldalon (`art.src` esetén ez helyett a kép jön). A `name` a saját neved. */
  Preview: ComponentType<{ item: ShopItem; name: string }>
  /** A Preview természetes szélessége (px): ehhez méretezzük a kis miniatűröket. */
  thumbWidth: number
  /** Az item oldalon a saját profilodon mutatja a tételt (keret, címke, flight). */
  tryOn?: boolean
  /** Gomb a kártya képén (Preview / Listen …). */
  Action?: ComponentType<{ item: ShopItem }>
  /** Extra rész az item oldalon az előnézet alatt (lejátszó, gomb …). */
  Detail?: ComponentType<{ item: ShopItem; name: string }>
  /** A típus CSS-e nem itt él: a rajzoló komponens importálja (pl. avatar-frame.tsx → kinds/frame.css), mert máshol is megjelenik. */
}

export const defineUi = (ui: KindUi): KindUi => ui
