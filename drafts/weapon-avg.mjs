// Recalculates "(avg X, armor 3: Y)" next to each weapon in weapondraft.txt.
// Usage: node drafts/weapon-avg.mjs [armor]   (default armor: 3)
import { readFileSync, writeFileSync } from 'node:fs'

const file = new URL('./weapondraft.txt', import.meta.url)
const armor = Number(process.argv[2] ?? 3)
if (!Number.isInteger(armor) || armor < 0) {
  console.error('Armor must be a whole number, 0 or more.')
  process.exit(1)
}

// "3-12 4-" at the end of a line, with or without earlier averages
const pattern = /(\d+)-(\d+) (\d+)-(?: *\(avg[^)\r\n]*\))?(?=[ \t]*\r?$)/gm
const before = readFileSync(file, 'utf8')
const after = before.replace(pattern, (_, ...groups) => {
  const [low, high, on] = groups.slice(0, 3).map(Number)
  const avg = (n) => ((low * (12 - n) + high * n) / 12).toFixed(2)
  return `${low}-${high} ${on}- (avg ${avg(on)}, armor ${armor}: ${avg(Math.max(0, on - armor))})`
})

if (after !== before) writeFileSync(file, after)
const old = new Set(before.split(/\r?\n/))
for (const line of after.split(/\r?\n/)) {
  if (line.includes('(avg ')) console.log((old.has(line) ? '  ' : '* ') + line)
}
