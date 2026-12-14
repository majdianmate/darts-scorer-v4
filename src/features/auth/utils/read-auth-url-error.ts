// features/auth/utils/read-auth-url-error.ts
export interface AuthUrlError {
    code: string
    description?: string
  }
  
  /** A Supabase a hibát query-ben vagy hash-ben is küldheti, mindkettőt nézzük. */
  export function readAuthUrlError(): AuthUrlError | null {
    if (typeof window === 'undefined') return null
    const query = new URLSearchParams(window.location.search)
    const hash = new URLSearchParams(window.location.hash.replace(/^#/, ''))
    const get = (key: string) => query.get(key) ?? hash.get(key) ?? undefined
  
    const error = get('error')
    if (!error) return null
    return { code: get('error_code') ?? error, description: get('error_description') }
  }