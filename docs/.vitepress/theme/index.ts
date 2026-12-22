import { h } from 'vue'
import DefaultTheme from 'vitepress/theme'
import type { Theme } from 'vitepress'
import './style.css'
import TermTooltip from './components/TermTooltip.vue'
import Entries from './components/Entries.vue'
import Races from './components/Races.vue'
import Classes from './components/Classes.vue'
import TalentIndex from './components/TalentIndex.vue'
import Enchantments from './components/Enchantments.vue'
import CharacterBuilder from './components/CharacterBuilder.vue'

export default {
  extends: DefaultTheme,
  Layout: () => h(DefaultTheme.Layout, null, { 'layout-bottom': () => h(TermTooltip) }),
  enhanceApp({ app }) {
    app.component('Entries', Entries)
    app.component('Races', Races)
    app.component('Classes', Classes)
    app.component('TalentIndex', TalentIndex)
    app.component('Enchantments', Enchantments)
    app.component('CharacterBuilder', CharacterBuilder)
  },
} satisfies Theme
