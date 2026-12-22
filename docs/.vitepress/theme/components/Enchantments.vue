<script setup lang="ts">
import { data } from '../../game.data'
</script>

<template>
  <ol class="sok-entries">
    <li v-for="(e, i) in data.enchantments" :key="i" v-html="e.html" />
  </ol>
</template>
