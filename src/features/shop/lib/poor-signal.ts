/** "Nincs elég Wolfram": a gomb megrázkódik, a fejléc egyenlege pirosan villan (a két rész nem ismeri egymást, ez köti össze). */
export const POOR_EVENT = 'shop:poor'
export const signalPoor = () => window.dispatchEvent(new Event(POOR_EVENT))
