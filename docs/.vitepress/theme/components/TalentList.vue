<script setup lang="ts">
import Tags from './Tags.vue'

defineProps<{ talents: { key: string; name: string; tags: string[]; html: string }[] }>()
</script>

<template>
  <ul v-if="talents.length" class="sok-entries">
    <li v-for="t in talents" :id="t.key" :key="t.key">
      <strong>{{ t.name }}</strong>
      <Tags :tags="t.tags" />
      <template v-if="t.html"> – <span v-html="t.html" /></template>
    </li>
  </ul>
  <p v-else class="sok-empty">No talents yet.</p>
</template>
