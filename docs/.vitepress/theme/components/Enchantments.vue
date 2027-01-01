<script setup lang="ts">
import { data } from '../../game.data'
</script>

<template>
  <ol class="sok-entries">
    <li v-for="(e, i) in data.enchantments" :key="i">
      <template v-if="e.prefix"><strong>{{ e.prefix }}</strong> – </template><span v-html="e.html" />
    </li>
  </ol>
</template>
