import fs from 'node:fs'
import path from 'node:path'
import { defineConfig, type Plugin } from 'vitepress'
import { DATA_DIR, loadGame } from '../../lib/load'
import { wikilinks } from '../../lib/wikilinks'
import { BASE } from '../../lib/site'

const DOCS = path.resolve(__dirname, '..')

// Pages with `draft: true` in frontmatter are left out unless DRAFTS=1.
function draftPages(dir = DOCS): string[] {
  if (process.env.DRAFTS === '1') return []
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name)
    if (e.isDirectory()) return e.name.startsWith('.') ? [] : draftPages(full)
    if (!e.name.endsWith('.md')) return []
    const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(fs.readFileSync(full, 'utf8'))
    return fm && /^draft:\s*true\s*$/m.test(fm[1]) ? [path.relative(DOCS, full).replace(/\\/g, '/')] : []
  })
}

// data/ is outside the folder the dev server watches. Treat any change there (also new, renamed or deleted
// files) as a config change: VitePress then checks the data and restarts itself.
function watchData(): Plugin {
  return {
    name: 'sok:watch-data',
    configureServer(server) {
      server.watcher.add(DATA_DIR)
      let timer: ReturnType<typeof setTimeout>
      const onChange = (file: string) => {
        if (!file.endsWith('.yaml') || path.relative(DATA_DIR, file).startsWith('..')) return
        clearTimeout(timer)
        timer = setTimeout(() => server.watcher.emit('change', path.resolve(__dirname, 'config.ts')), 100)
      }
      for (const event of ['add', 'change', 'unlink'] as const) server.watcher.on(event, onChange)
    },
  }
}

const game = loadGame()
let currentPage = ''

export default defineConfig({
  title: 'Shadow Of Korzen',
  description: 'A tabletop RPG of barbarians with laser guns.',
  base: BASE,
  cleanUrls: true,
  appearance: 'dark',
  srcExclude: draftPages(),
  vite: { plugins: [watchData()] },
  markdown: {
    config(md) {
      md.use(wikilinks, { resolve: game.resolve, warn: (m: string) => console.warn(`[docs] ${m} in ${currentPage}`) })
      const parse = md.parse.bind(md)
      md.parse = (src, env) => {
        currentPage = env?.relativePath ?? ''
        return parse(src, env)
      }
    },
  },
  themeConfig: {
    nav: [
      { text: 'Rules', link: '/introduction/' },
      { text: 'Character Builder', link: '/builder' },
    ],
    sidebar: [
      { text: 'Introduction', items: [{ text: 'Introduction', link: '/introduction/' }] },
      { text: 'Lore', items: [{ text: 'The World', link: '/lore/' }] },
      {
        text: 'Classes',
        items: [
          { text: 'Paths', link: '/classes/' },
          { text: 'Races', link: '/classes/races' },
          { text: 'Basic Classes', link: '/classes/basic-classes' },
          { text: 'Prestige Classes', link: '/classes/prestige-classes' },
          { text: 'Guild Classes', link: '/classes/guild-classes' },
          { text: 'Extra Talents', link: '/classes/extra-talents' },
        ],
      },
      { text: 'Talents', items: [{ text: 'All Talents', link: '/talents/' }] },
      {
        text: 'Mechanics',
        items: [
          { text: 'Base Mechanics', link: '/mechanics/base-mechanics' },
          { text: 'Combat', link: '/mechanics/combat' },
          { text: 'Equipment', link: '/mechanics/equipment' },
          { text: 'Environment Rolls', link: '/mechanics/environment-rolls' },
          { text: 'Effects', link: '/mechanics/effects' },
          { text: 'Glossary', link: '/mechanics/glossary' },
        ],
      },
      { text: 'Tools', items: [{ text: 'Character Builder', link: '/builder' }] },
    ],
    search: { provider: 'local' },
    outline: [2, 3],
  },
})
