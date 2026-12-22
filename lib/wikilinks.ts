// markdown-it plugin: [[Name]], [[Name|label]], [[kind:Name]] become tooltip links;
// [[/page#anchor|label]] becomes a plain link.
import type MarkdownIt from 'markdown-it'
import { BASE } from './site'

export type Resolve = (target: string) => { key: string; href: string } | null

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

export function wikilinks(md: MarkdownIt, opts: { resolve: Resolve; warn: (msg: string) => void }) {
  md.inline.ruler.before('link', 'wikilink', (state, silent) => {
    const src = state.src
    const start = state.pos
    if (src.charCodeAt(start) !== 0x5b || src.charCodeAt(start + 1) !== 0x5b) return false
    const end = src.indexOf(']]', start + 2)
    if (end < 0) return false
    if (silent) return true
    const inner = src.slice(start + 2, end)
    const [target, label = target] = inner.split('|').map((s) => s.trim())
    const token = state.push('html_inline', '', 0)
    if (target.startsWith('/')) {
      token.content = `<a href="${esc(BASE + target.slice(1))}">${esc(label)}</a>`
    } else {
      const hit = opts.resolve(target)
      if (hit) {
        token.content = `<a class="term" data-term="${esc(hit.key)}" href="${esc(hit.href)}">${esc(label)}</a>`
      } else {
        opts.warn(`Unresolved link [[${inner}]]`)
        token.content = `<span class="term-missing" title="Unresolved: ${esc(target)}">${esc(label)}</span>`
      }
    }
    state.pos = end + 2
    return true
  })
}
