// features/auth/lib/auth-urls.ts
export const AUTH_PATHS = {
    home: '/',
    verifyEmail: '/verify-email',
    resetPassword: '/reset-password',
  } as const
  
  export const authUrl = (path: string) => `${window.location.origin}${path}`