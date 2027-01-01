<script setup lang="ts">
// Tag labels. A tag named like a glossary term or effect gets its tooltip; a number at the end is ignored ("Ongoing Damage 3").
import { anchorOf } from '../../../../lib/site'
import { data } from '../../game.data'

defineProps<{ tags?: string[] }>()

const termOf = (tag: string) => {
  const name = tag.replace(/\s+(\d+|X)$/, '')
  return data.terms[anchorOf('glossary', name)] ?? data.terms[anchorOf('effect', name)]
}
</script>

<template>
  <span v-if="tags?.length" class="sok-tags">
    <template v-for="t in tags" :key="t">
      <a v-if="termOf(t)" class="sok-tag term" :data-term="termOf(t).key" :href="termOf(t).href">{{ t }}</a>
      <span v-else class="sok-tag">{{ t }}</span>
    </template>
  </span>
</template>
