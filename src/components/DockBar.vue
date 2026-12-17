<script setup>
import { ref } from 'vue'
import AppIcon from './AppIcon.vue'
import { apps, dockApps } from '../apps/registry.js'
import { openApp, windows } from '../composables/windows.js'
import { settings } from '../composables/system.js'

const BASE = 52
const sizes = ref({})
const bouncing = ref(null)
const items = ref([])

function magnify(event) {
  if (!settings.magnify) return
  const next = {}
  for (const element of items.value) {
    const box = element.getBoundingClientRect()
    const distance = Math.abs(event.clientX - (box.left + box.width / 2))
    next[element.dataset.id] = BASE + 30 * Math.max(0, 1 - distance / 140) ** 1.4
  }
  sizes.value = next
}

function launch(id) {
  if (!apps[id].href && !windows.some((w) => w.id === id)) {
    bouncing.value = id
    setTimeout(() => (bouncing.value = null), 900)
  }
  openApp(id)
}
</script>

<template>
  <div class="dock" @pointermove="magnify" @pointerleave="sizes = {}">
    <template v-for="id in dockApps" :key="id">
      <span v-if="id === '|'" class="divider" />
      <button v-else ref="items" :data-id="id" :aria-label="apps[id].name" :class="{ bounce: bouncing === id }"
        :style="{ '--size': `${sizes[id] || BASE}px` }" @click="launch(id)">
        <span class="tip">{{ apps[id].name }}</span>
        <AppIcon :id="id" />
        <span class="dot" :class="{ on: windows.some((w) => w.id === id) }" />
      </button>
    </template>
  </div>
</template>

<style scoped>
.dock { position: fixed; bottom: 8px; left: 50%; translate: -50% 0; z-index: 800; height: 72px; display: flex; align-items: flex-end; gap: 6px; padding: 0 10px; border-radius: 22px; background: rgb(255 255 255 / .2); border: 1px solid rgb(255 255 255 / .25); backdrop-filter: blur(24px) saturate(1.7); box-shadow: 0 10px 34px rgb(0 0 0 / .3); }
button { position: relative; display: flex; flex-direction: column; align-items: center; padding: 0 0 3px; background: none; border: 0; cursor: pointer; }
.app-icon { width: var(--size); height: var(--size); transition: width .08s, height .08s; }
.dot { width: 4px; height: 4px; margin-top: 3px; border-radius: 50%; }
.dot.on { background: #fff; }
.tip { position: absolute; bottom: calc(100% + 10px); padding: 4px 10px; border-radius: 6px; background: var(--panel); color: var(--text); font-size: 12px; white-space: nowrap; opacity: 0; pointer-events: none; }
button:hover .tip, button:focus-visible .tip { opacity: 1; }
.divider { align-self: center; width: 1px; height: 48px; margin: 0 4px; background: rgb(255 255 255 / .4); }
.bounce .app-icon { animation: bounce .45s 2 ease-in-out; }
@keyframes bounce { 50% { transform: translateY(-22px); } }
</style>
