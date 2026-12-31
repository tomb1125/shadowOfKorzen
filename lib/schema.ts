// Shapes of the files in data/. The build fails with a readable message when a file breaks them.
import { z } from 'zod'

const text = z.string().default('')
const tags = z.array(z.string()).default([])
const aliases = z.array(z.string()).default([])

export const Modifiers = z
  .object({
    maxFlux: z.number().optional(),
    attributeChoice: z.number().optional(), // pick an attribute, raise it by this much
  })
  .strict()
  .default({})

export const Talent = z
  .object({
    name: z.string(),
    tags,
    text,
    modifiers: Modifiers,
    // the player picks `count` different entries from this list; `tag` limits it to entries with that tag
    choose: z
      .object({
        from: z.enum(['mutations', 'hybrids', 'spells']),
        tag: z.string().optional(),
        count: z.number().int().positive().default(1),
      })
      .strict()
      .optional(),
    repeatable: z.number().int().positive().optional(),
  })
  .strict()

export const Rules = z
  .object({
    attributeArray: z.array(z.number()),
    startingTalents: z.number().int(),
    paths: z.array(
      z.object({ id: z.enum(['race', 'basic', 'prestige', 'guild']), name: z.string(), level: z.number().int().min(0) }).strict(),
    ),
    flux: z.object({ max: z.number(), value: z.number() }).strict(),
    xpBase: z.number(),
    wounds: z
      .object({ lightPerHeavy: z.number(), heavyPerCritical: z.number(), criticalLimit: z.number() })
      .strict(),
  })
  .strict()

export const Attribute = z.object({ id: z.string(), name: z.string(), short: z.string(), text }).strict()
export const Term = z.object({ name: z.string(), aliases, text }).strict()
export const Action = z.object({ name: z.string(), type: z.enum(['standard', 'move', 'minor']), aliases, text }).strict()
export const Entry = z.object({ name: z.string(), aliases, tags, text }).strict()
export const SPELL_TAGS = ['Arcane', 'Primal', 'Dark', 'Elemental', 'Holy'] as const
export const Spell = Entry.extend({ tags: z.array(z.enum(SPELL_TAGS)).default([]) })
export const Race = z
  .object({ name: z.string(), order: z.number().default(99), flavor: text, talents: z.array(Talent) })
  .strict()
export const Class = z
  .object({
    name: z.string(),
    path: z.enum(['basic', 'prestige', 'guild']),
    order: z.number().default(99),
    flavor: text, // lore, shown in italics
    passive: text, // rule every member of the class has
    talents: z.array(Talent),
    // extra lists shown below the talents, e.g. the Sword Lord's swords
    lists: z.array(z.object({ title: z.string(), entries: z.array(Entry) }).strict()).default([]),
  })
  .strict()
export const Armor = z
  .object({ name: z.string(), bonus: z.number(), cost: z.number(), save: z.string() })
  .strict()
export const Enchantment = z.object({ text }).strict()
