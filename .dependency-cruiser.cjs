/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
    forbidden: [
      {
        name: 'no-circular',
        severity: 'error',
        comment: 'Körkörös import tilos.',
        from: {},
        to: { circular: true },
      },
      {
        name: 'no-unresolvable',
        severity: 'error',
        comment: 'Nem létező fájlra mutató import.',
        from: {},
        to: { couldNotResolve: true },
      },
  
      // ---- RÉTEGEK: alulról felfelé építkezünk, visszafelé importálni tilos ----
      {
        name: 'lib-is-bottom',
        severity: 'error',
        comment: 'A src/lib a legalsó réteg: nem importálhat komponenst, szervert, feature-t vagy route-ot.',
        from: { path: '^src/lib/' },
        to: { path: '^src/(components|hooks|server|features|routes)/' },
      },
      {
        name: 'components-below-features',
        severity: 'error',
        comment: 'A közös komponensek nem ismerik a feature-öket, a szervert és a route-okat.',
        from: { path: '^src/components/' },
        to: { path: '^src/(features|server|routes)/' },
      },
      {
        name: 'hooks-below-features',
        severity: 'error',
        comment: 'A közös hookok nem ismerik a feature-öket, a szervert és a route-okat.',
        from: { path: '^src/hooks/' },
        to: { path: '^src/(features|server|routes)/' },
      },
      {
        name: 'server-not-ui',
        severity: 'error',
        comment: 'A közös szerver-kód nem importálhat komponenst, hookot, feature-t vagy route-ot.',
        from: { path: '^src/server/' },
        to: { path: '^src/(components|hooks|features|routes)/' },
      },
      {
        name: 'features-not-routes',
        severity: 'error',
        comment: 'A feature-ök nem importálnak route-ot (a route importálja a feature-t, nem fordítva).',
        from: { path: '^src/features/' },
        to: { path: '^src/routes/' },
      },
      {
        name: 'db-only-on-server',
        severity: 'error',
        comment: 'Az adatbázis-kliens (Prisma) csak szerver-oldali kódból importálható.',
        from: { path: '^src/(lib|components|hooks)/' },
        to: { path: '^src/server/db\\.ts$' },
      },
    ],
    options: {
      tsConfig: { fileName: 'tsconfig.json' },
      doNotFollow: { path: 'node_modules' },
      exclude: { path: '(^src/generated/|routeTree\\.gen\\.ts$)' },
      enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'require', 'node', 'default', 'types'] },
    },
  }