/** Véletlen szám az [a, b) tartományból (a részecskék paramétereihez). */
export const rand = (a: number, b: number): number => a + Math.random() * (b - a)
