/**
 * AZ E-MAILES LINKEK (megerősítés, jelszó-visszaállítás) FOGADÁSA.
 * A felhasználó a levélben lévő linkről érkezik; ha a link hibás vagy lejárt, a Supabase a hibát a címben adja vissza.
 */

export interface AuthUrlError {
    code: string
    description?: string
  }
  
  /** A Supabase a hibát query-ben vagy hash-ben is küldheti, mindkettőt nézzük. */
  export function readAuthUrlError(location: { search: string; hash: string } = window.location): AuthUrlError | null {
    const query = new URLSearchParams(location.search)
    const hash = new URLSearchParams(location.hash.replace(/^#/, ''))
    const get = (key: string) => query.get(key) ?? hash.get(key) ?? undefined
  
    const error = get('error')
    if (!error) return null
    return { code: get('error_code') ?? error, description: get('error_description') }
  }
  
  export type AuthLinkStatus = 'checking' | 'ready' | 'error'
  
  /**
   * Mi a link állapota?
   *  - 'error'    -> hiba van a címben, vagy a várakozási idő alatt nem jött belépés
   *  - 'ready'    -> a link érvényes, a felhasználó belépett vele
   *  - 'checking' -> még várunk
   */
  export function linkStatus(input: { urlError: AuthUrlError | null; hasSession: boolean; timedOut: boolean }): {
    status: AuthLinkStatus
    errorCode?: string
  } {
    if (input.urlError) return { status: 'error', errorCode: input.urlError.code }
    if (input.hasSession) return { status: 'ready' }
    if (input.timedOut) return { status: 'error', errorCode: 'timeout' }
    return { status: 'checking' }
  }