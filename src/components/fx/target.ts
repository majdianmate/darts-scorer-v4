/** A sidebar látható eleme a megadott címhez (a mobil menü zárva van: akkor nincs). */
export function findTarget(href: string | readonly string[]): HTMLElement | null {
  for (const h of typeof href === 'string' ? [href] : href) {
    const all = [...document.querySelectorAll<HTMLElement>(`a[href="${h}"]`)].filter((e) => e.getClientRects().length > 0)
    const hit = all.find((e) => e.closest('aside')) ?? all.at(0)
    if (hit) return hit
  }
  return null
}

/** A cél kis "puffanása", amikor valami beleér. */
export function bump(el: HTMLElement): void {
  el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.3)' }, { transform: 'scale(0.94)' }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' })
}
