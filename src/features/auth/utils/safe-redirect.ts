// features/auth/utils/safe-redirect.ts
export function safeRedirect(path: string | undefined, fallback = '/') {
    if (!path || !path.startsWith('/') || path.startsWith('//') || path.startsWith('/\\')) {
      return fallback
    }
    return path
  }