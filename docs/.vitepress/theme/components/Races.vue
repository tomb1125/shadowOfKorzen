<script setup lang="ts">
import { data } from '../../game.data'
import TalentList from './TalentList.vue'
</script>

<template>
  <section v-for="r in data.races" :key="r.key">
    <h2 :id="r.key" tabindex="-1">{{ r.name }} <a class="header-anchor" :href="'#' + r.key" aria-hidden="true"></a></h2>
    <p v-if="r.flavorHtml"><em v-html="r.flavorHtml" /></p>
    <TalentList :talents="r.talents" />
  </section>
</template>
