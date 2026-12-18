import type { RewardSummary } from '../server/grant-reward'
import { viewReward } from './reward-view'
import type { RewardRarity, RewardView } from './reward-view'

/** Az átvétel-animáció adatai: mit kapott a játékos, honnan indul a kártya és hová repül. */
export interface CeremonyData {
  view: RewardView
  /** Kiegészítő sor a kártya alatt (pl. már megvolt a tétel). */
  note?: string
  /** A sidebar eleme (az `a[href]`-je), ahová a kártya repül. Később bármi más is lehet. */
  target: string
  /** A sáv kártyájának helye a képernyőn (innen indul), ha látszik. */
  from: DOMRect | null
}

export const RARITY_COLOR: Record<RewardRarity, string> = {
  COMMON: '#9CA3AF',
  RARE: '#3B82F6',
  EPIC: '#8B5CF6',
  LEGENDARY: '#F59E0B',
  MYTHIC: 'var(--dp-accent)',
}
export const colorOf = (r: RewardRarity | null): string =>
  r ? RARITY_COLOR[r] : '#FBBF24'

/** A szerver válaszából a megjelenítendő jutalom és a célpont: tétel a Shopba, Wolfram a Walletbe. */
export function ceremonyOf(s: RewardSummary): Omit<CeremonyData, 'from'> {
  if (s.kind === 'wolfram')
    return {
      view: viewReward({ kind: 'wolfram', amount: s.amount }),
      target: '/wallet',
    }
  if (s.kind === 'duplicate')
    return {
      view: viewReward({ kind: 'wolfram', amount: s.wolfram }),
      note: 'You already had this item, so you got Wolfram instead.',
      target: '/wallet',
    }
  return {
    view: viewReward({ kind: 'item', itemId: s.itemId, qty: s.qty }),
    target: '/shop',
  }
}

/** A sidebar látható eleme a megadott címhez (a mobil menü zárva van: akkor nincs). */
export function findTarget(href: string): HTMLElement | null {
  const all = [
    ...document.querySelectorAll<HTMLElement>(`a[href="${href}"]`),
  ].filter((e) => e.getClientRects().length > 0)
  return all.find((e) => e.closest('aside')) ?? all.at(0) ?? null
}

/** A cél kis "puffanása", amikor a kártya beleér. */
export function bump(el: HTMLElement): void {
  el.animate(
    [
      { transform: 'scale(1)' },
      { transform: 'scale(1.3)' },
      { transform: 'scale(0.94)' },
      { transform: 'scale(1)' },
    ],
    { duration: 520, easing: 'ease-out' },
  )
}
