// Reads data/*.yaml, validates it and builds everything the site and the builder need.
// Runs in Node only (VitePress config and data loader).
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import YAML from 'yaml'
import MarkdownIt from 'markdown-it'
import { z } from 'zod'
import * as S from './schema'
import { choiceOptions } from './rules'
import { KIND_LABEL, anchorOf, hrefOf, slug } from './site'
import { wikilinks, type Resolve } from './wikilinks'

export const DATA_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../data')

function read<T extends z.ZodType>(schema: T, file: string): z.output<T> {
  const full = path.join(DATA_DIR, file)
  const raw = YAML.parse(fs.readFileSync(full, 'utf8'))
  const res = schema.safeParse(raw)
  if (!res.success) {
    const issues = res.error.issues.map((i) => `  ${i.path.join('.') || '(root)'}: ${i.message}`).join('\n')
    throw new Error(`Invalid data in data/${file}\n${issues}`)
  }
  return res.data
}

function readDir<T extends z.ZodType>(schema: T, dir: string) {
  return fs
    .readdirSync(path.join(DATA_DIR, dir))
    .filter((f) => f.endsWith('.yaml'))
    .map((f) => ({ id: f.replace(/\.yaml$/, ''), ...(read(schema, `${dir}/${f}`) as object) }) as z.output<T> & { id: string })
}

// One entry in the term index: everything that can be linked with [[Name]] and gets a tooltip.
export interface TermInfo {
  key: string
  kind: string
  label: string
  name: string
  href: string
  tags: string[]
  text: string
  html: string
}

export function loadGame() {
  const rules = read(S.Rules, 'rules.yaml')
  const attributes = read(z.array(S.Attribute), 'attributes.yaml')
  const glossary = read(z.array(S.Term), 'glossary.yaml')
  const effects = read(z.array(S.Term), 'effects.yaml')
  const actions = read(z.array(S.Action), 'actions.yaml')
  const ingredients = read(z.array(S.Term), 'ingredients.yaml')
  const mutations = read(z.array(S.Entry), 'mutations.yaml')
  const hybrids = read(z.array(S.Entry), 'animal-hybrids.yaml')
  const spells = read(z.array(S.Entry), 'minor-spells.yaml')
  const extraTalents = read(z.array(S.Talent), 'extra-talents.yaml')
  const armor = read(z.array(S.Armor), 'armor.yaml')
  const enchantments = read(z.array(S.Enchantment), 'enchantments.yaml')
  const races = readDir(S.Race, 'races').sort((a, b) => a.order - b.order)
  // One folder per path: data/classes/basic, prestige, guild.
  const classes = (['basic', 'prestige', 'guild'] as const)
    .flatMap((p) =>
      readDir(S.Class, `classes/${p}`).map((c) => {
        if (c.path !== p) throw new Error(`data/classes/${p}/${c.id}.yaml has path: ${c.path}, move it to classes/${c.path}`)
        return c
      }),
    )
    .sort((a, b) => a.order - b.order)

  const choiceLists: Record<string, { tags: string[] }[]> = { mutations, hybrids, spells }
  for (const { name, choose } of [...races.flatMap((r) => r.talents), ...classes.flatMap((c) => c.talents), ...extraTalents])
    if (choose && choiceOptions(choiceLists[choose.from], choose.tag).length < choose.count)
      throw new Error(`Talent "${name}" needs ${choose.count} of ${choose.from}${choose.tag ? ` tagged "${choose.tag}"` : ''}, but there are not enough`)

  // ---- term index ----
  const terms: Record<string, TermInfo> = {}
  const byName = new Map<string, string[]>()
  const add = (kind: string, e: { name: string; text?: string; aliases?: string[]; tags?: string[] }) => {
    const key = anchorOf(kind, e.name)
    if (terms[key]) throw new Error(`Duplicate ${kind} "${e.name}"`)
    terms[key] = { key, kind, label: KIND_LABEL[kind], name: e.name, href: hrefOf(kind, e.name), tags: e.tags ?? [], text: e.text ?? '', html: '' }
    for (const n of [e.name, ...(e.aliases ?? [])]) {
      const k = n.toLowerCase()
      byName.set(k, [...(byName.get(k) ?? []), key])
    }
    return key
  }

  const order = Object.keys(KIND_LABEL)
  const withKey = <T extends { name: string }>(kind: string, list: T[]) => list.map((e) => ({ ...e, key: add(kind, e as any) }))

  const out = {
    rules,
    attributes: withKey('attribute', attributes),
    glossary: withKey('glossary', glossary),
    effects: withKey('effect', effects),
    actions: withKey('action', actions),
    ingredients: withKey('ingredient', ingredients).map((s) => ({ ...s, id: slug(s.name) })),
    races: races.map((r) => ({
      ...r,
      key: add('race', { name: r.name, text: r.flavor }),
      talents: withKey('race-talent', r.talents),
    })),
    classes: classes.map((c) => ({
      ...c,
      key: add(`${c.path}-class`, { name: c.name, text: c.flavor }),
      talents: withKey(`${c.path}-talent`, c.talents),
      lists: c.lists.map((l) => ({ ...l, entries: withKey(`${c.path}-item`, l.entries) })),
    })),
    mutations: withKey('mutation', mutations),
    hybrids: withKey('hybrid', hybrids),
    spells: withKey('spell', spells),
    extraTalents: withKey('extra-talent', extraTalents),
    armor: withKey(
      'armor',
      armor.map((a) => ({ ...a, text: `Armor Save ${a.save}, ${a.cost} GP.` })),
    ).map((a) => ({ ...a, id: slug(a.name) })),
    enchantments,
  }

  const resolve: Resolve = (target) => {
    const m = /^([a-z-]+):(.+)$/.exec(target)
    let keys: string[] = []
    if (m && KIND_LABEL[m[1]]) keys = (byName.get(m[2].toLowerCase()) ?? []).filter((k) => terms[k].kind === m[1])
    else keys = byName.get(target.toLowerCase()) ?? []
    if (!keys.length) return null
    keys.sort((a, b) => order.indexOf(terms[a].kind) - order.indexOf(terms[b].kind))
    const t = terms[keys[0]]
    return { key: t.key, href: t.href }
  }

  return { ...out, terms, resolve }
}

export type LoadedGame = ReturnType<typeof loadGame>

// Turns every markdown `text` into `html` (with wikilinks) and drops the resolver, so the result is plain JSON.
export function renderGame(game: LoadedGame, warn: (msg: string) => void = (m) => console.warn(`[data] ${m}`)) {
  const md = new MarkdownIt({ html: false, typographer: true })
  let where = ''
  md.use(wikilinks, { resolve: game.resolve, warn: (m: string) => warn(`${m} in ${where}`) })
  const render = (s: string | undefined, ctx: string) => {
    where = ctx
    return s ? md.renderInline(s) : ''
  }

  for (const t of Object.values(game.terms)) t.html = render(t.text, `${t.label} "${t.name}"`)
  const h = <T extends { key: string; text?: string }>(list: T[]) =>
    list.map((e) => ({ ...e, html: game.terms[e.key].html }))

  const { resolve, ...rest } = game
  return {
    ...rest,
    attributes: h(rest.attributes),
    glossary: h(rest.glossary),
    effects: h(rest.effects),
    actions: h(rest.actions),
    ingredients: h(rest.ingredients),
    races: rest.races.map((r) => ({ ...r, flavorHtml: render(r.flavor, `race ${r.name}`), talents: h(r.talents) })),
    classes: rest.classes.map((c) => ({
      ...c,
      flavorHtml: render(c.flavor, `class ${c.name}`),
      passiveHtml: render(c.passive, `class ${c.name}`),
      talents: h(c.talents),
      lists: c.lists.map((l) => ({ ...l, entries: h(l.entries) })),
    })),
    mutations: h(rest.mutations),
    hybrids: h(rest.hybrids),
    spells: h(rest.spells),
    extraTalents: h(rest.extraTalents),
    armor: h(rest.armor),
    enchantments: rest.enchantments.map((e, i) => ({ ...e, html: render(e.text, `enchantment ${i + 1}`) })),
  }
}

export type GameData = ReturnType<typeof renderGame>
