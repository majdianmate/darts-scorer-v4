import { randomInt } from 'node:crypto'
import { prisma } from '#/db'
import { ClubError } from '../errors/club-error'

// Nincs benne a könnyen összetéveszthető I, L, O, 0, 1
const ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

/** Egyedi belépőkód a vendégnek: DART-XXXXXX */
export async function newGuestCode(): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt++) {
    const suffix = Array.from({ length: 6 }, () => ALPHABET.charAt(randomInt(ALPHABET.length))).join('')
    const code = `DART-${suffix}`
    const exists = await prisma.clubMember.findUnique({ where: { joinCode: code }, select: { id: true } })
    if (!exists) return code
  }
  throw new ClubError('UNKNOWN')
}