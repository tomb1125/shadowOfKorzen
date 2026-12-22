<script setup lang="ts">
// Character builder. Reads the same game data as the rule pages; saves to a JSON file on the player's PC
// and autosaves to this browser.
import { computed, onMounted, ref, watch } from 'vue'
import { data } from '../../game.data'
import { Character, newCharacter, parseCharacter } from '../../../../lib/character'
import { levelFromXp, talentSpreads, testTarget, xpForLevel } from '../../../../lib/rules'
import TalentList from './TalentList.vue'
import TalentPicker from './TalentPicker.vue'

const STORAGE_KEY = 'sok-character'
const rules = data.rules
const c = ref<Character>(newCharacter())
const message = ref<{ kind: 'ok' | 'error'; text: string } | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)

// ---------- lookups ----------
type Talent = (typeof data.races)[number]['talents'][number]
type PathId = (typeof rules.paths)[number]['id']
type Source = { path: PathId; owner: string }
const talentIndex = new Map<string, { talent: Talent; source: Source }>()
for (const r of data.races) for (const t of r.talents) talentIndex.set(t.key, { talent: t, source: { path: 'race', owner: r.name } })
for (const k of data.classes) for (const t of k.talents) talentIndex.set(t.key, { talent: t, source: { path: k.path, owner: k.name } })

const href = (key: string) => data.terms[key]?.href

// ---------- derived values ----------
const level = computed(() => levelFromXp(c.value.xp, rules.xpBase))
const nextLevelXp = computed(() => xpForLevel(level.value + 1, rules.xpBase))

const chosen = computed(() =>
  c.value.talents.map((t) => {
    const info = talentIndex.get(t.key)
    const choose = info?.talent.choose
    const variants = choose ? data[choose.from].filter((o) => t.choices?.includes(o.key)) : []
    return { ...t, info, variants, missing: (choose?.count ?? 0) - variants.length }
  }),
)
const has = (key: string) => c.value.talents.some((t) => t.key === key)

const attrValue = (id: string) => c.value.attributes[id] ?? 0

const trainingOf = (skillId: string) => c.value.skills[skillId] ?? 0
const skillBonus = (skillId: string) => rules.trainingLevels[trainingOf(skillId)].bonus
const trainingsUsed = computed(() => data.skills.reduce((s, k) => s + trainingOf(k.id), 0))
const trainingsAllowed = computed(() => rules.startingTrainedSkills + level.value)

/** Race and class tiers with what the player picked in each. */
const paths = computed(() =>
  rules.paths.map((p) => {
    const options = p.id === 'race' ? data.races : data.classes.filter((k) => k.path === p.id)
    const pickedId = p.id === 'race' ? c.value.race : c.value.classes[p.id]
    const picked = options.find((o) => o.id === pickedId) ?? null
    return {
      ...p,
      options,
      picked,
      // passive text and extra lists, which only classes have
      details: data.classes.find((k) => k.path === p.id && k.id === pickedId) ?? null,
      unlocked: level.value >= p.level,
      available: options.some((o) => o.talents.length),
      count: chosen.value.filter((t) => t.info?.source.path === p.id).length,
      // false once every talent of the picked race/class is bought
      canGrow: !!picked?.talents.some((t) => !has(t.key)),
    }
  }),
)
const classPaths = computed(() => paths.value.filter((p) => p.id !== 'race'))
/** Possible talent counts per class at this level. A class not picked yet counts as its biggest option. */
const spreads = computed(() =>
  talentSpreads(
    level.value,
    rules.startingTalents,
    classPaths.value.map((p) => ({
      level: p.level,
      size: p.picked ? p.picked.talents.length : Math.max(0, ...p.options.map((o) => o.talents.length)),
    })),
  ),
)
const talentsAllowed = computed(() => spreads.value[0].reduce((s, n) => s + n, 0))
/** Most talents each class can have at this level. */
const maxTalents = computed(() =>
  Object.fromEntries(classPaths.value.map((p, i) => [p.id, Math.max(...spreads.value.map((s) => s[i]))])),
)
/** Why no more talents can be ticked in this class; undefined when they can. */
function closedReason(p: (typeof paths.value)[number]) {
  if (!p.unlocked) return `${p.name} is available from level ${p.level}.`
  const max = maxTalents.value[p.id]
  if (p.id !== 'race' && p.count >= max)
    return `At most ${max} ${p.name} talent${max === 1 ? '' : 's'} at level ${level.value}. Untick one to swap.`
}
/** Talents go to the class with the fewest, so no class may be 2+ ahead of one that can still grow. */
const unbalanced = computed(() => {
  const counts = classPaths.value.map((p) => p.count).join()
  if (spreads.value.some((s) => s.join() === counts)) return []
  const open = classPaths.value.filter((p) => p.unlocked && p.canGrow).sort((a, b) => a.count - b.count)
  const least = open[0]
  return least ? classPaths.value.filter((p) => p.count - least.count >= 2).map((p) => `${p.name} is ${p.count - least.count} talents ahead of ${least.name}`) : []
})
/** Class talents only; race talents are free. */
const talentsUsed = computed(() => chosen.value.filter((t) => t.info?.source.path !== 'race').length)

/** Rows of the validation panel. `todo` lists what is still wrong; empty means done. */
const checks = computed(() => {
  const unassigned = data.attributes.filter((a) => c.value.attributes[a.id] == null)
  const attributes = unassigned.length ? [`Assign ${unassigned.map((a) => a.name).join(', ')}`] : []

  const pathChecks = paths.value
    .filter((p) => p.unlocked || p.picked)
    .map((p) => {
      const max = maxTalents.value[p.id]
      const todo: string[] = []
      if (!p.unlocked) todo.push(`Available from level ${p.level}`)
      else if (!p.picked && p.available) todo.push(`Choose a ${p.name.toLowerCase()}`)
      else if (p.count > max) todo.push(`At most ${max} talent${max === 1 ? '' : 's'} at level ${level.value}`)
      const count = p.id === 'race' ? '' : ` (${p.count} / ${max})`
      return { label: p.name, value: p.picked ? p.picked.name + count : p.available ? '–' : 'None yet', todo }
    })


  const diff = (used: number, allowed: number) =>
    used < allowed ? [`Choose ${allowed - used} more`] : used > allowed ? [`Remove ${used - allowed}`] : []
  const talents = diff(talentsUsed.value, talentsAllowed.value)
  talents.push(...unbalanced.value)
  for (const t of chosen.value) if (t.missing > 0) talents.push(`${t.info!.talent.name}: choose ${t.missing} more`)

  return [
    { label: 'Attributes', value: `${data.attributes.length - unassigned.length} / ${data.attributes.length}`, todo: attributes },
    ...pathChecks,
    { label: 'Skill trainings', value: `${trainingsUsed.value} / ${trainingsAllowed.value}`, todo: diff(trainingsUsed.value, trainingsAllowed.value) },
    { label: 'Class talents', value: `${talentsUsed.value} / ${talentsAllowed.value}`, todo: talents },
  ]
})
const complete = computed(() => checks.value.every((k) => !k.todo.length))

// ---------- edits ----------
function setAttribute(id: string, value: string) {
  const v = value === '' ? null : Number(value)
  // the value moves here; whoever held it before loses it
  if (v != null) for (const [k, cur] of Object.entries(c.value.attributes)) if (cur === v) c.value.attributes[k] = null
  c.value.attributes[id] = v
}
const valueTakenBy = (v: number) => Object.entries(c.value.attributes).find(([, cur]) => cur === v)?.[0]

/** All talents of a race are owned from the start; keeps variants already chosen. */
function withRaceTalents(talents: Character['talents'], raceId: string | null): Character['talents'] {
  const owned = data.races.find((r) => r.id === raceId)?.talents ?? []
  return [
    ...owned.map((o) => talents.find((t) => t.key === o.key) ?? { key: o.key }),
    ...talents.filter((t) => talentIndex.get(t.key)?.source.path !== 'race'),
  ]
}
function setPath(path: PathId, id: string) {
  c.value.talents = c.value.talents.filter((t) => talentIndex.get(t.key)?.source.path !== path)
  if (path === 'race') {
    c.value.race = id || null
    c.value.talents = withRaceTalents(c.value.talents, c.value.race)
  }
  else c.value.classes[path] = id || null
}
function toggleTalent(key: string) {
  c.value.talents = has(key) ? c.value.talents.filter((t) => t.key !== key) : [...c.value.talents, { key }]
}
function chooseVariant(key: string, slot: number, choice: string) {
  const t = c.value.talents.find((t) => t.key === key)
  const count = talentIndex.get(key)?.talent.choose?.count
  if (t && count) t.choices = Array.from({ length: count }, (_, i) => (i === slot ? choice : (t.choices?.[i] ?? '')))
}
function setTraining(skillId: string, idx: number) {
  c.value.skills[skillId] = idx
}

// ---------- save / load ----------
/** Opens a save, dropping classes and talents that are no longer in the rules. Returns a note about what was dropped. */
function open(character: Character) {
  const classes = { ...character.classes }
  let dropped = 0
  for (const tier of ['basic', 'prestige', 'guild'] as const)
    if (classes[tier] && !data.classes.some((k) => k.path === tier && k.id === classes[tier])) {
      classes[tier] = null
      dropped++
    }
  const talents = character.talents.filter((t) => talentIndex.has(t.key))
  dropped += character.talents.length - talents.length
  c.value = { ...character, classes, talents: withRaceTalents(talents, character.race) }
  return dropped ? 'Removed classes or talents that are no longer in the rules.' : ''
}
function download() {
  const blob = new Blob([JSON.stringify(c.value, null, 2)], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `${(c.value.name || 'character').replace(/[^\p{L}\p{N} _-]+/gu, '').trim() || 'character'}.json`
  a.click()
  URL.revokeObjectURL(a.href)
  message.value = { kind: 'ok', text: `Saved ${a.download}.` }
}
async function upload(e: Event) {
  const file = (e.target as HTMLInputElement).files?.[0]
  if (!file) return
  const res = parseCharacter(await file.text())
  if (res.ok) {
    const note = open(res.character)
    message.value = { kind: 'ok', text: `Loaded ${file.name}. ${note}` }
  } else message.value = { kind: 'error', text: `Could not load ${file.name}: ${res.error}` }
  ;(e.target as HTMLInputElement).value = ''
}
function reset() {
  if (confirm('Start a new character? Unsaved changes to this one are lost.')) {
    c.value = newCharacter()
    message.value = null
  }
}

onMounted(() => {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    const res = parseCharacter(saved)
    const note = res.ok && open(res.character)
    if (note) message.value = { kind: 'ok', text: note }
  }
  watch(c, (v) => localStorage.setItem(STORAGE_KEY, JSON.stringify(v)), { deep: true })
})
</script>

<template>
  <div class="sok-builder">
    <header class="bar">
      <h1>Character Builder</h1>
      <div class="actions">
        <button @click="reset">New</button>
        <button @click="fileInput?.click()">Load file</button>
        <button class="primary" @click="download">Save file</button>
        <input ref="fileInput" type="file" accept=".json,application/json" hidden @change="upload" />
      </div>
    </header>
    <p v-if="message" :class="['msg', message.kind]">{{ message.text }}</p>
    <p class="hint">Changes are kept in this browser automatically. Use “Save file” to keep a copy on your PC.</p>

    <section :class="['card', 'validation', { complete }]">
      <h2>{{ complete ? 'Character complete' : 'To finish' }}</h2>
      <div class="checks">
        <div v-for="k in checks" :key="k.label" :class="['check', { ok: !k.todo.length }]">
          <span class="check-label">{{ k.todo.length ? '!' : '✓' }} {{ k.label }}</span>
          <strong>{{ k.value }}</strong>
          <span v-for="t in k.todo" :key="t" class="todo">{{ t }}</span>
        </div>
      </div>
      <p class="bought">
        Talents:
        <template v-if="!chosen.length">none</template>
        <template v-for="(t, i) in chosen" :key="t.key">
          <template v-if="i">, </template>
          <a v-if="t.info" class="term" :data-term="t.key" :href="href(t.key)">{{ t.info.talent.name }}</a>
          <template v-else>{{ t.key }}</template>
          <template v-if="t.variants.length">: {{ t.variants.map((v) => v.name).join(' + ') }}</template>
          <template v-if="t.info"> ({{ t.info.source.owner }})</template>
        </template>
      </p>
    </section>

    <section class="card identity">
      <label>Name <input v-model="c.name" /></label>
      <label>Player <input v-model="c.player" /></label>
      <label>Concept <input v-model="c.concept" placeholder="Barbarian with a laser rifle" /></label>
    </section>

    <section class="card">
      <h2>Progress</h2>
      <div class="stats">
        <label class="stat">Experience <input v-model.number="c.xp" type="number" min="0" /></label>
        <div class="stat">Level <span class="num">{{ level }}</span></div>
      </div>
      <p class="hint">
        Level {{ level + 1 }} at {{ nextLevelXp }} XP.
      </p>
    </section>

    <section class="card">
      <h2>Attributes</h2>
      <p class="hint">Assign {{ rules.attributeArray.join(', ') }}, each once.</p>
      <div class="stats">
        <div v-for="a in data.attributes" :key="a.id" class="stat">
          <a class="term" :data-term="a.key" :href="href(a.key)">{{ a.name }}</a>
          <select
            :aria-label="a.name"
            :value="c.attributes[a.id] ?? ''"
            @change="setAttribute(a.id, ($event.target as HTMLSelectElement).value)"
          >
            <option value="">–</option>
            <option v-for="v in rules.attributeArray" :key="v" :value="v">
              {{ v }}{{ valueTakenBy(v) && valueTakenBy(v) !== a.id ? ' (move)' : '' }}
            </option>
          </select>
        </div>
      </div>
    </section>

    <section v-for="p in paths" :key="p.id" class="card">
      <h2>{{ p.name }}</h2>
      <select
        :aria-label="p.name"
        :value="p.picked?.id ?? ''"
        :disabled="!p.picked && (!p.unlocked || !p.available)"
        @change="setPath(p.id, ($event.target as HTMLSelectElement).value)"
      >
        <option value="">
          {{ !p.unlocked ? `Available from level ${p.level}` : p.available ? `Choose a ${p.name.toLowerCase()}…` : 'None yet' }}
        </option>
        <option v-for="o in p.options" :key="o.id" :value="o.id" :disabled="!p.unlocked || !o.talents.length">
          {{ o.name }}{{ o.talents.length ? '' : ' (no talents yet)' }}
        </option>
      </select>
      <p v-if="p.picked && !p.unlocked" class="todo">Available from level {{ p.level }}. Remove this class or gain experience.</p>
      <p v-if="p.picked && p.unlocked && p.id !== 'race'" class="hint">Talents: {{ p.count }} / {{ maxTalents[p.id] }} possible at level {{ level }}.</p>
      <p v-if="p.picked?.flavorHtml" class="hint"><em v-html="p.picked.flavorHtml" /></p>
      <p v-if="p.details?.passiveHtml" class="passive"><strong>Passive</strong> – <span v-html="p.details.passiveHtml" /></p>
      <TalentPicker :talents="p.picked?.talents ?? []" :bought="c.talents" :locked="p.id === 'race' ? 'You get all talents of your race for free.' : undefined" :closed="closedReason(p)" @toggle="toggleTalent" @choose="chooseVariant" />
      <div v-for="l in p.details?.lists ?? []" :key="l.title" class="extra-list">
        <strong>{{ l.title }}</strong>
        <TalentList :talents="l.entries" />
      </div>
    </section>

    <section class="card">
      <h2>Skills</h2>
      <p class="hint">
        Trainings used {{ trainingsUsed }} / {{ trainingsAllowed }}. Each step: Untrained → Trained → +10 → +20.
      </p>
      <table class="skills">
        <thead>
          <tr><th>Skill</th><th>Attr.</th><th>Training</th><th>Target</th></tr>
        </thead>
        <tbody>
          <tr v-for="s in data.skills" :key="s.id" :class="{ trained: trainingOf(s.id) > 0 }">
            <td><a class="term" :data-term="s.key" :href="href(s.key)">{{ s.name }}</a></td>
            <td>{{ data.attributes.find((a) => a.id === s.attribute)?.short }}</td>
            <td>
              <span class="steps">
                <button
                  v-for="(lv, i) in rules.trainingLevels"
                  :key="lv.id"
                  :class="{ on: trainingOf(s.id) === i }"
                  @click="setTraining(s.id, i)"
                >
                  {{ lv.label }}
                </button>
              </span>
            </td>
            <td class="num">{{ testTarget(attrValue(s.attribute), skillBonus(s.id)) }}</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="card">
      <h2>Gear</h2>
      <div class="row">
        <span>Armor</span>
        <select v-model="c.armor">
          <option :value="null">None</option>
          <option v-for="a in data.armor" :key="a.id" :value="a.id">{{ a.name }} ({{ a.save }})</option>
        </select>
      </div>
      <label class="block">Equipment <textarea v-model="c.equipment" rows="4" /></label>
    </section>

    <section class="card">
      <h2>Notes</h2>
      <textarea v-model="c.notes" rows="5" />
    </section>

  </div>
</template>

<style scoped>
.sok-builder {
  max-width: 960px;
  margin: 0 auto;
  padding: 24px 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}
.bar h1 {
  font-size: 28px;
  font-weight: 700;
}
.actions {
  display: flex;
  gap: 8px;
}
.card {
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
  padding: 16px;
  background: var(--vp-c-bg-soft);
}
.card h2 {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 8px;
  color: var(--vp-c-brand-1);
}
.card .hint,
p.hint {
  font-size: 13px;
  color: var(--vp-c-text-2);
  margin: 4px 0 8px;
}
.identity {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 12px;
}
.identity label,
label.block {
  display: flex;
  flex-direction: column;
  font-size: 13px;
  color: var(--vp-c-text-2);
  gap: 4px;
}
.row {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 8px;
  padding: 3px 0;
}
.num {
  font-variant-numeric: tabular-nums;
  font-weight: 600;
  min-width: 2.5em;
  text-align: right;
}
.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
}
.stat {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 14px;
}
.stat .num {
  font-size: 20px;
  text-align: left;
}
.stat input,
.stat select {
  width: 100%;
  min-width: 0;
}
input,
select,
textarea {
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 4px 8px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font: inherit;
}
select {
  min-width: 90px;
}
.card > select {
  width: 100%;
}
textarea {
  width: 100%;
  resize: vertical;
}
input[type='checkbox'] {
  width: auto;
}
button {
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  padding: 4px 12px;
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  font-size: 14px;
  cursor: pointer;
}
button:hover {
  border-color: var(--vp-c-brand-1);
}
button.primary,
button.on {
  background: var(--vp-c-brand-1);
  border-color: var(--vp-c-brand-1);
  color: #fff;
}
.passive,
.extra-list {
  margin: 8px 0;
  font-size: 14px;
}
.extra-list :deep(ul) {
  margin-top: 4px;
  padding-left: 20px;
  list-style: disc;
}
.steps {
  display: inline-flex;
  gap: 4px;
  align-items: center;
}
.steps button {
  padding: 1px 8px;
  font-size: 12px;
}
.skills {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}
.skills th,
.skills td {
  text-align: left;
  padding: 4px 6px;
  border-bottom: 1px solid var(--vp-c-divider);
}
.skills tr:not(.trained) td:first-child a {
  opacity: 0.75;
}
.msg.ok {
  color: var(--vp-c-green-1);
}
.msg.error {
  color: var(--vp-c-red-1);
}
.validation {
  border-color: var(--vp-c-warning-1);
}
.validation.complete {
  border-color: var(--vp-c-green-1);
}
.checks {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 12px;
}
.check {
  display: flex;
  flex-direction: column;
  padding-left: 10px;
  border-left: 3px solid var(--vp-c-warning-1);
  font-size: 14px;
}
.check.ok {
  border-color: var(--vp-c-green-1);
}
.check-label {
  font-size: 13px;
  color: var(--vp-c-text-2);
}
.todo {
  font-size: 13px;
  color: var(--vp-c-warning-1);
}
.bought {
  margin-top: 12px;
  font-size: 14px;
}
</style>
