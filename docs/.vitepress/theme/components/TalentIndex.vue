<script setup lang="ts">
// Every talent in the game, grouped by where it comes from. Each name links to its full entry.
import { computed } from 'vue'
import { data } from '../../game.data'

const groups = computed(() => [
  ...data.races.map((r) => ({ title: `Race: ${r.name}`, talents: r.talents })),
  ...data.classes.map((c) => ({ title: `${c.path[0].toUpperCase() + c.path.slice(1)} Class: ${c.name}`, talents: c.talents })),
  { title: 'Extra Talents', talents: data.extraTalents },
].filter((g) => g.talents.length))
</script>

<template>
  <div v-for="g in groups" :key="g.title">
    <h3>{{ g.title }}</h3>
    <ul class="sok-entries">
      <li v-for="t in g.talents" :key="t.key">
        <a class="term" :data-term="t.key" :href="data.terms[t.key].href">{{ t.name }}</a>
      </li>
    </ul>
  </div>
</template>
