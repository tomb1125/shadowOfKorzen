<script setup lang="ts">
import { computed } from 'vue'
import { data } from '../../game.data'
import TalentList from './TalentList.vue'

const props = defineProps<{ path: 'basic' | 'prestige' | 'guild' }>()
const list = computed(() => data.classes.filter((c) => c.path === props.path))
</script>

<template>
  <section v-for="c in list" :key="c.key">
    <h2 :id="c.key" tabindex="-1">{{ c.name }} <a class="header-anchor" :href="'#' + c.key" aria-hidden="true"></a></h2>
    <p v-if="c.flavorHtml"><em v-html="c.flavorHtml" /></p>
    <p v-if="c.passiveHtml"><strong>Passive</strong> – <span v-html="c.passiveHtml" /></p>
    <TalentList :talents="c.talents" />
    <template v-for="l in c.lists" :key="l.title">
      <p><strong>{{ l.title }}</strong></p>
      <TalentList :talents="l.entries" />
    </template>
  </section>
  <p v-if="!list.length" class="sok-empty">None yet.</p>
</template>
