/** A kijelölt felhasználók színei (a kijelölés sorrendjében, az első szabad szín kerül sorra). */
export const USER_COLORS = ['#2DD4BF', '#F59E0B', '#F472B6', '#60A5FA', '#A3E635', '#C084FC'] as const

/** Az első szín, amit a kijelöltek közül még senki nem használ. */
export const nextColor = (used: readonly string[]): string => USER_COLORS.find((c) => !used.includes(c)) ?? USER_COLORS[0]
