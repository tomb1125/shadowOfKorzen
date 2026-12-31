<script setup lang="ts">
// Talent checkboxes for the builder. A bought talent with `choose` also shows its variant dropdowns.
import { data } from '../../game.data'
import type { Character } from '../../../../lib/character'
import { choiceOptions } from '../../../../lib/rules'
import Tags from './Tags.vue'

type Talent = (typeof data.races)[number]['talents'][number]

const props = defineProps<{
  talents: Talent[]
  bought: Character['talents']
  /** set when talents are always owned and can't be unticked; the reason, shown as a tooltip */
  locked?: string
  /** set when talents can be removed but not added; the reason, shown as a tooltip */
  closed?: string
}>()
const emit = defineEmits<{ toggle: [key: string]; choose: [key: string, slot: number, choice: string] }>()

const entry = (key: string) => props.bought.find((t) => t.key === key)
const blocked = (key: string) => props.locked || (!entry(key) && props.closed) || undefined
const choices = (key: string) => entry(key)?.choices ?? []
const options = (t: Talent) => (t.choose ? choiceOptions(data[t.choose.from], t.choose.tag) : [])
const picked = (t: Talent, slot: number) => options(t).find((o) => o.key === choices(t.key)[slot])
const takenElsewhere = (key: string, slot: number, choice: string) =>
  choices(key).some((k, i) => i !== slot && k === choice)
</script>

<template>
  <div v-for="t in talents" :key="t.key" class="talent">
    <label :class="{ blocked: blocked(t.key) }">
      <span class="box" :data-tip="blocked(t.key)">
        <input
          type="checkbox"
          :checked="!!entry(t.key)"
          :disabled="!!blocked(t.key)"
          :aria-description="blocked(t.key)"
          @change="emit('toggle', t.key)"
        />
      </span>
      <span>
        <a class="term" :data-term="t.key" :href="data.terms[t.key]?.href">{{ t.name }}</a><Tags :tags="t.tags" />
        <span class="text" v-html="t.html" />
      </span>
    </label>
    <div v-if="t.choose && entry(t.key)" class="variants">
      <div v-for="slot in t.choose.count" :key="slot">
        <select
          :aria-label="`${t.name} choice ${slot}`"
          :value="picked(t, slot - 1)?.key ?? ''"
          @change="emit('choose', t.key, slot - 1, ($event.target as HTMLSelectElement).value)"
        >
          <option value="">Choose…</option>
          <option
            v-for="o in options(t)"
            :key="o.key"
            :value="o.key"
            :disabled="takenElsewhere(t.key, slot - 1, o.key)"
          >
            {{ o.name }}
          </option>
        </select>
        <p v-if="picked(t, slot - 1)?.html || picked(t, slot - 1)?.tags.length" class="text">
          <Tags :tags="picked(t, slot - 1)!.tags" />
          <span v-html="picked(t, slot - 1)!.html" />
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.talent {
  padding: 8px 0;
  border-top: 1px solid var(--vp-c-divider);
  font-size: 14px;
}
label {
  display: flex;
  gap: 8px;
  align-items: flex-start;
  cursor: pointer;
}
label.blocked {
  cursor: default;
}
.box {
  position: relative;
  flex: none;
  padding-top: 2px;
}
.box[data-tip],
.box[data-tip] input {
  cursor: not-allowed;
}
.box[data-tip]:hover::after {
  content: attr(data-tip);
  position: absolute;
  z-index: 10;
  left: 0;
  bottom: calc(100% + 4px);
  width: max-content;
  max-width: 260px;
  padding: 6px 10px;
  border: 1px solid var(--vp-c-brand-1);
  border-radius: 8px;
  background: var(--vp-c-bg-elv);
  color: var(--vp-c-text-1);
  font-size: 13px;
  line-height: 1.4;
  pointer-events: none;
}
.text {
  display: block;
  color: var(--vp-c-text-2);
}
.variants {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 12px;
  margin: 8px 0 0 21px;
}
select {
  width: 100%;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 4px 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
}
</style>
