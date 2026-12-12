export const walletKeys = {
    all: ['wallet'] as const,
    summary: ['wallet', 'summary'] as const,
    ledger: (limit: number) => ['wallet', 'ledger', limit] as const,
    ledgerAll: ['wallet', 'ledger'] as const,
  }