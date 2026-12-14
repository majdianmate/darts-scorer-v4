export interface PasswordStrength {
  /** 1 (gyenge) .. 4 (erős) */
  score: 1 | 2 | 3 | 4
  label: string
}

const LABELS = { 1: 'Weak', 2: 'Fair', 3: 'Good', 4: 'Strong' } as const

/** Egyszerű, függőség nélküli jelszóerősség-becslés (csak visszajelzés, nem szabály). */
export function getPasswordStrength(password: string): PasswordStrength {
  if (password.length < 8) return { score: 1, label: 'Too short' }

  let score = 1
  if (password.length >= 12) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  const capped = Math.min(score, 4) as 1 | 2 | 3 | 4
  return { score: capped, label: LABELS[capped] }
}
