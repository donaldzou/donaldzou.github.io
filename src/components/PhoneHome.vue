<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import AppIcon from './AppIcon.vue'
import ContributionsWidget from './ContributionsWidget.vue'
import { apps } from '../apps/registry.js'
import { useNow } from '../composables/system.js'
import { profile } from '../data/profile.js'

defineEmits(['lock'])
const current = ref(null)
const now = useNow()
const grid = ['about', 'experience', 'projects', 'wgdashboard', 'hitscounter', 'settings']
const dock = ['terminal', 'github', 'linkedin']

// An open app adds a history entry, so the phone's back gesture closes it.
function open(id) {
  if (apps[id].href) { window.open(apps[id].href, '_blank', 'noopener'); return }
  if (current.value) history.replaceState({ app: id }, '')
  else history.pushState({ app: id }, '')
  current.value = id
}
const close = () => history.back()
const pop = () => (current.value = history.state?.app || null)
onMounted(() => { addEventListener('popstate', pop); pop() })
onUnmounted(() => removeEventListener('popstate', pop))
</script>

<template>
  <main class="phone">
    <div class="status">
      <time>{{ now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/, '') }}</time>
      <button @click="$emit('lock')">Lock</button>
    </div>
    <div class="home" :inert="!!current">
      <button class="widget" @click="open('about')">
        <img :src="profile.avatar" alt="">
        <span><strong>{{ profile.name }}</strong><small>{{ profile.tagline }}</small></span>
      </button>
      <ContributionsWidget :weeks="26" @open="open('contributions')" />
      <div class="grid">
        <button v-for="id in grid" :key="id" class="icon" @click="open(id)"><AppIcon :id="id" /><span>{{ apps[id].name }}</span></button>
      </div>
      <div class="phone-dock">
        <button v-for="id in dock" :key="id" class="icon" :aria-label="apps[id].name" @click="open(id)"><AppIcon :id="id" /></button>
      </div>
    </div>
    <Transition name="sheet">
      <section v-if="current" :key="current" class="sheet" :class="{ dark: apps[current].dark }" :aria-label="apps[current].name">
        <header>
          <button @click="close">‹ Home</button>
          <h2>{{ apps[current].name }}</h2>
        </header>
        <div class="body"><component :is="apps[current].component" mobile @open="open" @close="close" /></div>
        <button class="indicator" aria-label="Go home" @click="close" />
      </section>
    </Transition>
  </main>
</template>

<style scoped>
.phone { position: fixed; inset: 0; color: #fff; }
button { background: none; border: 0; color: inherit; font: inherit; cursor: pointer; }
.status { display: flex; justify-content: space-between; align-items: center; padding: max(8px, env(safe-area-inset-top)) 22px 4px; font-weight: 600; }
.home { position: absolute; inset: calc(env(safe-area-inset-top) + 44px) 0 0; display: flex; flex-direction: column; gap: 24px; padding: 8px 18px max(14px, env(safe-area-inset-bottom)); overflow-y: auto; }
.widget { display: flex; align-items: center; gap: 14px; padding: 16px; border-radius: 22px; background: rgb(255 255 255 / .18); backdrop-filter: blur(20px); text-align: left; }
.widget img { width: 56px; height: 56px; border-radius: 50%; }
.widget span { display: flex; flex-direction: column; }
.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(76px, 1fr)); gap: 20px 8px; }
.icon { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 0; font-size: 12px; text-shadow: 0 1px 4px rgb(0 0 0 / .6); }
.icon .app-icon { width: 60px; height: 60px; }
.phone-dock { margin-top: auto; display: flex; justify-content: space-around; padding: 14px; border-radius: 30px; background: rgb(255 255 255 / .22); backdrop-filter: blur(24px); flex-shrink: 0; }
.sheet { position: fixed; inset: 0; display: flex; flex-direction: column; background: var(--sheet); color: var(--text); }
.sheet.dark { background: #1c1c1e; color: #fff; }
header { position: relative; display: flex; align-items: center; padding: env(safe-area-inset-top) 8px 0; border-bottom: 1px solid var(--line); }
header button { padding: 12px 8px; color: var(--accent); z-index: 1; }
h2 { position: absolute; inset: env(safe-area-inset-top) 0 0; margin: 0; display: grid; place-content: center; font-size: 16px; pointer-events: none; }
.body { flex: 1; min-height: 0; overflow: auto; }
.indicator { flex-shrink: 0; height: calc(22px + env(safe-area-inset-bottom)); position: relative; }
.indicator::after { content: ''; position: absolute; top: 8px; left: 50%; translate: -50% 0; width: 130px; height: 5px; border-radius: 9px; background: currentColor; opacity: .6; }
@media (max-height: 740px) { .home { gap: 14px; } .widget { padding: 12px 16px; } }
</style>
