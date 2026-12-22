// Character file format, used by the builder for save/load (JSON on the player's PC).
import { z } from 'zod'

export const CHARACTER_FORMAT = 'shadow-of-korzen-character'
export const CHARACTER_VERSION = 2

const count = z.number().int().min(0).default(0)

export const Character = z.object({
  format: z.literal(CHARACTER_FORMAT),
  version: z.literal(CHARACTER_VERSION),
  name: z.string().default(''),
  player: z.string().default(''),
  concept: z.string().default(''),
  /** attribute id -> value picked from the attribute array */
  attributes: z.record(z.string(), z.number().nullable()).default({}),
  /** skill id -> index into rules.trainingLevels (0 = untrained) */
  skills: z.record(z.string(), z.number().int().min(0)).default({}),
  race: z.string().nullable().default(null),
  /** chosen class id per tier */
  classes: z
    .object({
      basic: z.string().nullable().default(null),
      prestige: z.string().nullable().default(null),
      guild: z.string().nullable().default(null),
    })
    .default({ basic: null, prestige: null, guild: null }),
  /** chosen talents by key; `choices` holds the picked variants (e.g. mutation keys), '' = not picked yet */
  talents: z.array(z.object({ key: z.string(), choices: z.array(z.string()).optional() })).default([]),
  xp: count,
  armor: z.string().nullable().default(null),
  equipment: z.string().default(''),
  notes: z.string().default(''),
})

export type Character = z.infer<typeof Character>

export const newCharacter = (): Character =>
  Character.parse({ format: CHARACTER_FORMAT, version: CHARACTER_VERSION })

/** Version 1 called the Basic Class "primary". */
function upgrade(raw: any) {
  if (raw?.format !== CHARACTER_FORMAT || raw.version !== 1) return raw
  const { primaryClass, ...rest } = raw
  return {
    ...rest,
    version: 2,
    classes: { basic: primaryClass ?? null },
    talents: Array.isArray(raw.talents)
      ? raw.talents.map((t: any) => ({ ...t, key: String(t?.key).replace(/^primary-talent-/, 'basic-talent-') }))
      : raw.talents,
  }
}

export function parseCharacter(json: string): { ok: true; character: Character } | { ok: false; error: string } {
  let raw: unknown
  try {
    raw = JSON.parse(json)
  } catch {
    return { ok: false, error: 'This file is not valid JSON.' }
  }
  const res = Character.safeParse(upgrade(raw))
  if (!res.success)
    return {
      ok: false,
      error: res.error.issues.map((i) => `${i.path.join('.') || 'file'}: ${i.message}`).join('; '),
    }
  return { ok: true, character: res.data }
}
