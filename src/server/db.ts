import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '#/generated/prisma/client'
import { getServerEnv } from '#/lib/env'

declare global {
  var __prisma: PrismaClient | undefined
}

/** Az adatbázis-kliens. CSAK szerver-oldali kódból importáld. Fejlesztés közben újratöltéskor is ugyanaz a kapcsolat marad. */
export const prisma =
  globalThis.__prisma ?? new PrismaClient({ adapter: new PrismaPg({ connectionString: getServerEnv().DATABASE_URL }) })

if (process.env.NODE_ENV !== 'production') globalThis.__prisma = prisma