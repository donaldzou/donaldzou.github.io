<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import AppIcon from './AppIcon.vue'
import { apps } from '../apps/registry.js'
import { openApp } from '../composables/windows.js'

const emit = defineEmits(['close'])
const query = ref('')
const index = ref(0)
const field = ref(null)
const results = computed(() => Object.entries(apps).filter(([, app]) => app.name.toLowerCase().includes(query.value.trim().toLowerCase())))
watch(query, () => (index.value = 0))
onMounted(() => field.value.focus())

function pick(id) {
  emit('close')
  if (id) openApp(id)
}
const step = (by) => (index.value = (index.value + by + results.value.length) % (results.value.length || 1))
</script>

<template>
  <div class="backdrop" @pointerdown.self="emit('close')">
    <div class="spotlight" role="dialog" aria-label="Search">
      <input ref="field" v-model="query" placeholder="Spotlight Search" aria-label="Search apps" spellcheck="false"
        @keydown.down.prevent="step(1)" @keydown.up.prevent="step(-1)" @keydown.enter="pick(results[index]?.[0])" @keydown.esc="emit('close')">
      <ul>
        <li v-for="([id, app], i) in results" :key="id">
          <button :class="{ active: i === index }" @click="pick(id)" @pointermove="index = i"><AppIcon :id="id" />{{ app.name }}</button>
        </li>
      </ul>
    </div>
  </div>
</template>

<style scoped>
.backdrop { position: fixed; inset: 0; z-index: 1000; display: flex; justify-content: center; align-items: flex-start; padding-top: 16vh; }
.spotlight { width: min(560px, 90vw); max-height: 60vh; display: flex; flex-direction: column; border-radius: 16px; overflow: hidden; background: var(--panel); color: var(--text); border: 1px solid var(--line); backdrop-filter: blur(40px) saturate(1.8); box-shadow: 0 30px 80px rgb(0 0 0 / .45); }
input { padding: 16px 20px; font-size: 22px; background: none; border: 0; outline: 0; color: inherit; border-bottom: 1px solid var(--line); }
ul { margin: 0; padding: 6px; list-style: none; overflow: auto; }
button { display: flex; align-items: center; gap: 10px; width: 100%; padding: 6px 10px; border: 0; border-radius: 8px; background: none; color: inherit; font: inherit; cursor: pointer; }
button.active { background: var(--accent); color: #fff; }
.app-icon { width: 28px; height: 28px; }
</style>
