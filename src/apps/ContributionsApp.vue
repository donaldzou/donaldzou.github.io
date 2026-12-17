<script setup>
import { defineAsyncComponent, ref } from 'vue'
import HeatMap from '../components/HeatMap.vue'
import { useContributions, describe } from '../composables/contributions.js'
import { profile } from '../data/profile.js'

const Skyline = defineAsyncComponent({
  loader: () => import('../components/Skyline.vue'), loadingComponent: HeatMap, errorComponent: HeatMap, delay: 0,
})
const flat = ref(false)

const { data, failed } = useContributions()
const picked = ref(null)
</script>

<template>
  <div class="page">
    <p v-if="failed">Contribution data isn't available right now.</p>
    <p v-else-if="!data" class="muted">Loading…</p>
    <template v-else>
      <h1>{{ data.total.toLocaleString('en-US') }} contributions</h1>
      <p class="muted">Past year · {{ data.streak }} day streak</p>
      <div v-if="flat" class="scroll"><HeatMap class="year" :days="data.days" :weeks="54" @pick="picked = $event" /></div>
      <Skyline v-else :days="data.days" :weeks="54" interactive @pick="picked = $event" />
      <p aria-live="polite">{{ describe(picked || data.latest) }}</p>
      <p v-if="!flat" class="muted">Drag to rotate, scroll or pinch to zoom.</p>
      <p class="muted">Includes commits, pull requests, issues and reviews. Refreshed several times a day.</p>
    </template>
    <button v-if="data" class="button" @click="flat = !flat">{{ flat ? '3D view' : 'Flat view' }}</button>
    <a class="button" :href="profile.links.github" target="_blank" rel="noopener">View on GitHub</a>
  </div>
</template>

<style scoped>
/* Start scrolled to the newest week on narrow screens. */
.scroll { display: flex; flex-direction: row-reverse; overflow-x: auto; padding-bottom: 6px; }
.year { flex: 1 0 640px; }
.button { margin-right: 8px; }
</style>
