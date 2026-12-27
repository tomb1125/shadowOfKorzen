// Site-wide settings shared by the VitePress config and the data loader.
// Sub-path the site is served from; must match the GitHub repository name for GitHub Pages.
export const BASE = '/shadowOfKorzen/'

export const slug = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

// Where each kind of entry is shown. Anchor = `${kind}-${slug(name)}`.
export const KIND_PAGE: Record<string, string> = {
  glossary: 'mechanics/glossary',
  attribute: 'mechanics/base-mechanics',
  skill: 'mechanics/base-mechanics',
  ingredient: 'mechanics/base-mechanics',
  effect: 'mechanics/combat',
  action: 'mechanics/combat',
  armor: 'mechanics/equipment',
  race: 'classes/races',
  'race-talent': 'classes/races',
  mutation: 'classes/races',
  hybrid: 'classes/races',
  'basic-class': 'classes/basic-classes',
  'basic-talent': 'classes/basic-classes',
  'guild-class': 'classes/guild-classes',
  'guild-talent': 'classes/guild-classes',
  'prestige-class': 'classes/prestige-classes',
  'prestige-talent': 'classes/prestige-classes',
  'basic-item': 'classes/basic-classes',
  'prestige-item': 'classes/prestige-classes',
  'guild-item': 'classes/guild-classes',
  spell: 'classes/extra-talents',
  'extra-talent': 'classes/extra-talents',
}

// Label shown in tooltips; also the priority when two entries share a name (first wins).
export const KIND_LABEL: Record<string, string> = {
  glossary: 'Rule',
  attribute: 'Attribute',
  skill: 'Skill',
  effect: 'Effect',
  action: 'Action',
  ingredient: 'Ingredient',
  race: 'Race',
  'basic-class': 'Basic Class',
  'guild-class': 'Guild Class',
  'prestige-class': 'Prestige Class',
  'race-talent': 'Race Talent',
  'basic-talent': 'Class Talent',
  'guild-talent': 'Guild Talent',
  'prestige-talent': 'Prestige Talent',
  'extra-talent': 'Extra Talent',
  'basic-item': 'Class Item',
  'prestige-item': 'Class Item',
  'guild-item': 'Class Item',
  mutation: 'Mutation',
  hybrid: 'Animal Hybrid',
  spell: 'Minor Spell',
  armor: 'Armor',
}

export const anchorOf = (kind: string, name: string) => `${kind}-${slug(name)}`
export const hrefOf = (kind: string, name: string) => `${BASE}${KIND_PAGE[kind]}#${anchorOf(kind, name)}`
