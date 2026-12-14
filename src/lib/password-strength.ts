export interface PasswordRule {
    label: string
    ok: boolean
  }
  
  /** A jelszó erőssége: a szabályok listája és egy 0-5 közötti pontszám (a mérőhöz). */
  export function scorePassword(password: string): { rules: PasswordRule[]; score: number } {
    if (!password) {
      return {
        rules: [
          { label: '8+ characters', ok: false },
          { label: 'A number', ok: false },
          { label: 'Upper & lower case', ok: false },
        ],
        score: 0,
      }
    }
    const rules: PasswordRule[] = [
      { label: '8+ characters', ok: password.length >= 8 },
      { label: 'A number', ok: /\d/.test(password) },
      { label: 'Upper & lower case', ok: /[a-z]/.test(password) && /[A-Z]/.test(password) },
    ]
    let score = rules.filter((r) => r.ok).length
    if (password.length >= 12) score += 1
    if (/[^A-Za-z0-9]/.test(password)) score += 1
    return { rules, score }
  }
  
  /** A pontszám szöveges megnevezése. */
  export const STRENGTH_LABEL = ['', 'Weak', 'Weak', 'Okay', 'Strong', 'Bullseye'] as const