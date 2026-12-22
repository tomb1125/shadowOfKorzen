<script setup lang="ts">
// Renders one data list as "Name – descriptor" lines, e.g. <Entries set="effects" />.
import { computed } from 'vue'
import { data } from '../../game.data'
import Tags from './Tags.vue'

type Set = 'attributes' | 'skills' | 'glossary' | 'effects' | 'actions' | 'ingredients' | 'mutations' | 'hybrids' | 'spells' | 'extraTalents' | 'armor'

const props = defineProps<{ set: Set; type?: string; numbered?: boolean }>()

const items = computed(() =>
  (data[props.set] as any[])
    .filter((e) => !props.type || e.type === props.type)
    .map((e) => ({ key: e.key as string, name: e.name as string, short: e.short as string | undefined, tags: (e.tags ?? []) as string[], html: e.html as string })),
)
</script>

<template>
  <component :is="numbered ? 'ol' : 'ul'" class="sok-entries">
    <li v-for="e in items" :id="e.key" :key="e.key">
      <strong>{{ e.name }}</strong>
      <span v-if="e.short"> ({{ e.short }})</span>
      <Tags :tags="e.tags" />
      <template v-if="e.html"> – <span v-html="e.html" /></template>
    </li>
  </component>
</template>
