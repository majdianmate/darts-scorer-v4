/** Rétegszabályok. Az alap: nincs körkörös import, nincs feloldhatatlan import. Minden új branch a saját feature-jének tiltásait ide írja. */
module.exports = {
    forbidden: [
      { name: 'no-circular', severity: 'error', comment: 'Körkörös import tilos.', from: {}, to: { circular: true } },
      { name: 'no-unresolvable', severity: 'error', comment: 'Nem létező fájlra mutató import.', from: {}, to: { couldNotResolve: true } },
    ],
    options: {
      tsConfig: { fileName: 'tsconfig.json' },
      exclude: { path: ['node_modules', 'src/generated', 'routeTree.gen'] },
      doNotFollow: { path: 'node_modules' },
      tsPreCompilationDeps: false,
      enhancedResolveOptions: { exportsFields: ['exports'], conditionNames: ['import', 'require', 'node', 'default'] },
    },
  }