import type { PrismaClient } from '#/generated/prisma/client'
import type { ProfileStore } from './profile.core'

/** Ezeket a mezőket adjuk a kliensnek a profilból (a `Profile` típus ezekkel egyezik). */
const PROFILE_SELECT = {
  id: true,
  email: true,
  name: true,
  displayName: true,
  username: true,
  image: true,
  color: true,
  isAdmin: true,
  isVerified: true,
  isOnboarded: true,
  createdAt: true,
} as const

/** A `ProfileStore` megvalósítása Prismával. Az adatbázis-kliens kívülről érkezik, hogy ez a fájl ne importálja közvetlenül. */
export function profileStore(db: PrismaClient): ProfileStore {
  return {
    findProfile: (userId) => db.user.findUnique({ where: { id: userId }, select: PROFILE_SELECT }),

    usernameExists: async (username) =>
      (await db.user.findFirst({ where: { username: { equals: username, mode: 'insensitive' } }, select: { id: true } })) !== null,

    // Csak azt zárja le, aki még nem kész: a felhasználónév az onboarding után nem módosítható.
    finishOnboarding: async (userId, { username, displayName }) =>
      (await db.user.updateMany({ where: { id: userId, isOnboarded: false }, data: { username, displayName, isOnboarded: true } })).count > 0,

    setImage: async (userId, image) => {
      await db.user.update({ where: { id: userId }, data: { image }, select: { id: true } })
    },

    isUniqueViolation: (error) => typeof error === 'object' && error !== null && 'code' in error && error.code === 'P2002',
  }
}