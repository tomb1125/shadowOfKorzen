<script setup lang="ts">
// One tooltip for the whole site: shows the entry behind any <a class="term" data-term="..."> on hover or focus.
// On touch screens the first tap shows the tooltip, a second tap follows the link.
import { onMounted, onBeforeUnmount, ref, watch } from 'vue'
import { useRoute } from 'vitepress'
import { data } from '../../game.data'
import Tags from './Tags.vue'

const term = ref<(typeof data.terms)[string] | null>(null)
const pos = ref({ top: 0, left: 0, above: false })
const box = ref<HTMLElement | null>(null)
let anchor: HTMLElement | null = null
let hideTimer: ReturnType<typeof setTimeout> | undefined

function show(el: HTMLElement) {
  const t = data.terms[el.dataset.term ?? '']
  if (!t) return
  clearTimeout(hideTimer)
  anchor = el
  term.value = t
  const r = el.getBoundingClientRect()
  const width = Math.min(360, window.innerWidth - 16)
  const above = r.bottom + 200 > window.innerHeight && r.top > 200
  pos.value = {
    left: Math.max(8, Math.min(r.left, window.innerWidth - width - 8)),
    top: above ? r.top - 6 : r.bottom + 6,
    above,
  }
}

function hide(delay = 150) {
  clearTimeout(hideTimer)
  hideTimer = setTimeout(() => {
    term.value = null
    anchor = null
  }, delay)
}

const termOf = (e: Event) => (e.target as HTMLElement | null)?.closest?.('a.term[data-term]') as HTMLElement | null

function onOver(e: Event) {
  const el = termOf(e)
  if (el) show(el)
  else if (box.value?.contains(e.target as Node)) clearTimeout(hideTimer)
}
function onOut(e: Event) {
  if (termOf(e) || box.value?.contains(e.target as Node)) hide()
}
function onClick(e: MouseEvent) {
  const el = termOf(e)
  if (!el || box.value?.contains(el)) return
  const touch = window.matchMedia('(hover: none)').matches
  if (touch && anchor !== el) {
    e.preventDefault()
    show(el)
  }
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') hide(0)
}

onMounted(() => {
  document.addEventListener('mouseover', onOver)
  document.addEventListener('mouseout', onOut)
  document.addEventListener('focusin', onOver)
  document.addEventListener('focusout', onOut)
  document.addEventListener('click', onClick, true)
  document.addEventListener('keydown', onKey)
  window.addEventListener('scroll', () => hide(0), { passive: true })
})
onBeforeUnmount(() => {
  document.removeEventListener('mouseover', onOver)
  document.removeEventListener('mouseout', onOut)
  document.removeEventListener('focusin', onOver)
  document.removeEventListener('focusout', onOut)
  document.removeEventListener('click', onClick, true)
  document.removeEventListener('keydown', onKey)
})
const route = useRoute()
watch(() => route.path, () => hide(0))
</script>

<template>
  <div
    v-if="term"
    ref="box"
    class="sok-tooltip"
    role="tooltip"
    :class="{ above: pos.above }"
    :style="{ top: pos.top + 'px', left: pos.left + 'px' }"
  >
    <div class="sok-tooltip-head">
      <strong>{{ term.name }}</strong>
      <span class="sok-kind">{{ term.label }}</span>
    </div>
    <Tags :tags="term.tags" />
    <div v-if="term.html" class="sok-tooltip-body" v-html="term.html" />
    <div v-else class="sok-tooltip-body sok-empty">Not written yet.</div>
    <a class="sok-tooltip-more" :href="term.href">Open →</a>
  </div>
</template>
