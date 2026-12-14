/**
 * Átirányítás-védelem: csak az app saját útvonalára engedünk visszalépni ("/valami").
 * Idegen címet ("https://rossz.hu", "//rossz.hu") nem: azzal egy hamis link átvihetné a felhasználót máshova.
 */
export function safeRedirect(path: string | undefined | null, fallback = '/'): string {
    if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) return fallback
    return path
  }