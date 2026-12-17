<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { apps } from '../apps/registry.js'
import { activeWindow, closeWindow, openApp, windows } from '../composables/windows.js'
import { settings, useNow } from '../composables/system.js'
import { profile } from '../data/profile.js'

const emit = defineEmits(['lock', 'shutdown', 'restart', 'spotlight'])
const open = ref(null)
const now = useNow()
const active = computed(() => activeWindow.value)
const external = (url) => () => window.open(url, '_blank', 'noopener')

const menus = computed(() => [
  { id: 'system', items: [
    ['About This Visitor Mac', () => openApp('about')],
    ['System Settings…', () => openApp('settings')],
    null,
    ['Restart…', () => emit('restart')],
    ['Shut Down…', () => emit('shutdown')],
    ['Lock Screen', () => emit('lock')],
  ] },
  { id: 'app', label: active.value ? apps[active.value.id].name : 'Finder', bold: true, items: [
    ['Close Window', active.value && (() => closeWindow(active.value.id))],
    ['Minimize', active.value && (() => (active.value.minimized = true))],
    ['Zoom', active.value && (() => (active.value.maximized = !active.value.maximized))],
  ] },
  { id: 'go', label: 'Go', items: ['about', 'experience', 'projects', 'terminal'].map((id) => [apps[id].name, () => openApp(id)]) },
  { id: 'window', label: 'Window', items: windows.length
    ? [...windows.map((w) => [apps[w.id].name, () => openApp(w.id)]), null, ['Close All', () => windows.splice(0)]]
    : [['No open windows', null]] },
  { id: 'help', label: 'Help', items: [['GitHub', external(profile.links.github)], ['LinkedIn', external(profile.links.linkedin)], ['Old version of this site', () => location.assign(profile.links.oldSite)]] },
])

function choose(action) {
  open.value = null
  action()
}
const dismiss = (event) => { if (!event.target.closest('.menubar')) open.value = null }
const escape = (event) => { if (event.key === 'Escape') open.value = null }
onMounted(() => { addEventListener('pointerdown', dismiss); addEventListener('keydown', escape) })
onUnmounted(() => { removeEventListener('pointerdown', dismiss); removeEventListener('keydown', escape) })
</script>

<template>
  <nav class="menubar">
    <div v-for="menu in menus" :key="menu.id" class="menu">
      <button :class="{ open: open === menu.id, bold: menu.bold }" :aria-expanded="open === menu.id" :aria-label="menu.label || 'System menu'"
        @click="open = open === menu.id ? null : menu.id" @pointerenter="open && (open = menu.id)">
        <img v-if="menu.id === 'system'" :src="profile.avatar" alt="">
        <template v-else>{{ menu.label }}</template>
      </button>
      <ul v-if="open === menu.id" class="dropdown">
        <li v-for="(item, i) in menu.items" :key="i">
          <hr v-if="!item">
          <button v-else :disabled="!item[1]" @click="choose(item[1])">{{ item[0] }}</button>
        </li>
      </ul>
    </div>
    <span class="spacer" />
    <button :aria-label="settings.theme === 'dark' ? 'Use light appearance' : 'Use dark appearance'" @click="settings.theme = settings.theme === 'dark' ? 'light' : 'dark'">
      {{ settings.theme === 'dark' ? '☾' : '☀︎' }}
    </button>
    <button aria-label="Search (Command K)" @click="emit('spotlight')">
      <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7" cy="7" r="5" /><path d="m11 11 4 4" /></svg>
    </button>
    <time>{{ now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }) }}&nbsp; {{ now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) }}</time>
  </nav>
</template>

<style scoped>
.menubar { position: fixed; inset: 0 0 auto; height: 28px; z-index: 900; display: flex; align-items: center; padding: 0 10px; font-size: 13px; color: #fff; background: rgb(20 20 30 / .38); backdrop-filter: blur(24px) saturate(1.6); }
button { height: 22px; padding: 0 10px; background: none; border: 0; border-radius: 5px; color: inherit; font: inherit; cursor: default; display: inline-flex; align-items: center; }
.menubar > button:hover, .menu > button:hover, button.open { background: rgb(255 255 255 / .2); }
.bold { font-weight: 700; }
img { width: 18px; height: 18px; border-radius: 50%; }
.menu { position: relative; }
.spacer { flex: 1; }
time { padding-left: 8px; white-space: nowrap; }
.dropdown { position: absolute; top: 26px; left: 0; min-width: 220px; margin: 0; padding: 5px; list-style: none; border-radius: 8px; background: var(--panel); color: var(--text); backdrop-filter: blur(30px) saturate(1.8); border: 1px solid var(--line); box-shadow: 0 10px 30px rgb(0 0 0 / .3); }
.dropdown button { width: 100%; }
.dropdown button:not(:disabled):hover { background: var(--accent); color: #fff; }
.dropdown button:disabled { opacity: .4; }
hr { border: 0; border-top: 1px solid var(--line); margin: 5px 8px; }
</style>
