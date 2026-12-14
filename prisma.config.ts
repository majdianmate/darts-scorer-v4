import 'dotenv/config'

import { defineConfig, env } from 'prisma/config'

export default defineConfig({
  schema: './prisma/schema.prisma',
  migrations: {
    path: './prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    // Session/direct URL — required for migrate/introspection (not the PgBouncer pooler).
    url: env('DIRECT_URL'),
  },
})
