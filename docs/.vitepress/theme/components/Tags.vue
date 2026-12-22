<script setup lang="ts">
defineProps<{ tags?: string[] }>()
</script>

<template>
  <span v-if="tags?.length" class="sok-tags">
    <span v-for="t in tags" :key="t" class="sok-tag">{{ t }}</span>
  </span>
</template>
