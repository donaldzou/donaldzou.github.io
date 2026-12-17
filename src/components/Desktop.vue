<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import MenuBar from './MenuBar.vue'
import DockBar from './DockBar.vue'
import AppWindow from './AppWindow.vue'
import AppIcon from './AppIcon.vue'
import ContributionsWidget from './ContributionsWidget.vue'
import SpotlightSearch from './SpotlightSearch.vue'
import { windows, openApp } from '../composables/windows.js'
import { apps } from '../apps/registry.js'
import { settings } from '../composables/system.js'

defineEmits(['lock', 'shutdown', 'restart'])
const spotlight = ref(false)
const shortcuts = ['about', 'projects', 'wgdashboard', 'hitscounter']

function keys(event) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    spotlight.value = !spotlight.value
  }
}
onMounted(() => addEventListener('keydown', keys))
onUnmounted(() => removeEventListener('keydown', keys))
</script>

<template>
  <main>
    <MenuBar @lock="$emit('lock')" @shutdown="$emit('shutdown')" @restart="$emit('restart')" @spotlight="spotlight = true" />
    <ContributionsWidget class="desk-widget" :weeks="26" :chart="settings.wallpaper !== 'skyline'" @open="openApp('contributions')" />
    <ul class="icons">
      <li v-for="id in shortcuts" :key="id">
        <!-- Double click like a Mac; Enter and taps open it too. -->
        <button @dblclick="openApp(id)" @keydown.enter.prevent="openApp(id)" @pointerup="$event.pointerType !== 'mouse' && openApp(id)" :title="`Double-click to open ${apps[id].name}`">
          <AppIcon :id="id" /><span>{{ apps[id].name }}</span>
        </button>
      </li>
    </ul>
    <TransitionGroup name="window">
      <AppWindow v-for="win in windows" v-show="!win.minimized" :key="win.id" :win="win" />
    </TransitionGroup>
    <DockBar />
    <SpotlightSearch v-if="spotlight" @close="spotlight = false" />
  </main>
</template>

<style scoped>
.desk-widget { position: fixed; top: 44px; left: 16px; width: 260px; }
.icons { position: fixed; top: 44px; right: 12px; margin: 0; padding: 0; list-style: none; display: grid; gap: 14px; }
.icons button { display: flex; flex-direction: column; align-items: center; gap: 4px; width: 92px; padding: 6px; border: 0; border-radius: 8px; background: none; color: #fff; font-size: 12px; text-shadow: 0 1px 4px rgb(0 0 0 / .8); }
.icons button:focus, .icons button:hover { background: rgb(255 255 255 / .18); }
.icons .app-icon { width: 56px; height: 56px; }
</style>
