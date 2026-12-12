/** A dashboard hibakódjai és az olvasható üzenetük. */
export const DASHBOARD_ERROR_MESSAGES = {
    NOT_FOUND: 'Your profile could not be found.',
    UNKNOWN: 'Something went wrong while loading the dashboard.',
  } as const
  
  export type DashboardErrorCode = keyof typeof DASHBOARD_ERROR_MESSAGES
  
  export const isDashboardErrorCode = (value: string): value is DashboardErrorCode => value in DASHBOARD_ERROR_MESSAGES