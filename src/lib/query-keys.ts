/**
 * LEKÉRDEZÉS-KULCSOK GYÁRA. Egy feature kulcsai mind ugyanazzal a névvel kezdődnek, így egy
 * `invalidateQueries({ queryKey: walletKeys.all })` az összes wallet-adatot frissíti.
 *
 *   export const walletKeys = createKeys('wallet')
 *   walletKeys.all                       // ['wallet']
 *   walletKeys.of('summary')             // ['wallet', 'summary']
 *   walletKeys.of('ledger', 30)          // ['wallet', 'ledger', 30]
 */
export function createKeys<const N extends string>(name: N) {
    return {
      all: [name] as const,
      of: <const P extends readonly unknown[]>(...parts: P) => [name, ...parts] as const,
    }
  }