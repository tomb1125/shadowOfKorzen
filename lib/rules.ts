// Rule formulas. Used by the character builder and rule pages, so they never disagree.

/** Total experience needed to reach `level` (gaining level L costs base + L). */
export function xpForLevel(level: number, base: number) {
  let total = 0
  for (let l = 1; l <= level; l++) total += base + l
  return total
}

export function levelFromXp(xp: number, base: number) {
  let level = 0
  while (xpForLevel(level + 1, base) <= xp) level++
  return level
}

/**
 * Replays every level-up: a newly opened class must get a talent first, otherwise the talent goes to any open class.
 * Returns all talent spreads possible at `level`, one count per class. `size` = talents the class has to offer.
 */
export function talentSpreads(level: number, startingTalents: number, classes: { level: number; size: number }[]) {
  let spreads = [classes.map(() => 0)]
  const lastUnlock = Math.max(0, ...classes.map((k) => k.level))
  for (let l = 0; l <= level; l++) {
    for (let n = l === 0 ? startingTalents : 1; n > 0; n--) {
      const next = new Map<string, number[]>()
      for (const s of spreads) {
        const open = classes.flatMap((k, i) => (k.level <= l && s[i] < k.size ? [i] : []))
        const fresh = open.filter((i) => s[i] === 0)
        const grown = (fresh.length ? fresh : open).map((i) => s.map((v, j) => (j === i ? v + 1 : v)))
        for (const g of grown.length ? grown : [s]) next.set(g.join(), g)
      }
      spreads = [...next.values()]
    }
    // every talent in the game is bought
    if (l >= lastUnlock && spreads.every((s) => s.every((v, i) => v >= classes[i].size))) break
  }
  return spreads
}

/** Flux cost of a Second Chance, or gain of Showing Off: the unit die, 0 counts as 10. */
export const unitDie = (roll: number) => roll % 10 || 10

/** Entries a talent with `choose` can pick from. */
export const choiceOptions = <T extends { tags: string[] }>(list: T[], tag?: string) =>
  tag ? list.filter((o) => o.tags.includes(tag)) : list
