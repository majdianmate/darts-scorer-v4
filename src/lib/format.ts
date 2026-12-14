/**
 * SZÁMOK ÉS DÁTUMOK MEGJELENÍTÉSE: az egész app egyetlen helyen formáz.
 * A nyelv és az időzóna FIX (en-US, Europe/Budapest), különben a szerver és a böngésző más-más szöveget
 * rajzolna ugyanarra az időpontra, és az oldal betöltésekor "hydration" hibát kapnánk.
 */
const LOCALE = 'en-US'
const TIME_ZONE = 'Europe/Budapest'

type DateInput = Date | string | number

const toDate = (d: DateInput) => (d instanceof Date ? d : new Date(d))

const dateFormat = (options: Intl.DateTimeFormatOptions) => {
  const f = new Intl.DateTimeFormat(LOCALE, { timeZone: TIME_ZONE, hourCycle: 'h23', ...options })
  return (d: DateInput) => f.format(toDate(d))
}

/** 1234567 → "1,234,567" */
export const formatNumber = (n: number) => n.toLocaleString(LOCALE)

/** 50 → "+50", -20 → "-20", 0 → "0" */
export const signed = (n: number) => `${n > 0 ? '+' : ''}${formatNumber(n)}`

/** "Dec 14, 2026" */
export const formatDate = dateFormat({ year: 'numeric', month: 'short', day: 'numeric' })

/** "Dec 14" */
export const formatDay = dateFormat({ month: 'short', day: 'numeric' })

/** "Dec 2026" */
export const formatMonth = dateFormat({ year: 'numeric', month: 'short' })

/** "21:30" */
export const formatTime = dateFormat({ hour: '2-digit', minute: '2-digit' })

/** "Dec 14, 21:30" */
export const formatDateTime = dateFormat({ month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })

const dayKeyFormat = new Intl.DateTimeFormat('sv-SE', { timeZone: TIME_ZONE })

/** A budapesti naptári nap azonosítója: "2026-12-14". A "napi egyszer" szabályokhoz (pl. napi jutalom). */
export const dayKey = (d: DateInput = new Date()) => dayKeyFormat.format(toDate(d))