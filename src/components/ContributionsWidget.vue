<script setup>
import { defineAsyncComponent } from 'vue'
import HeatMap from './HeatMap.vue'
import { useContributions, formatDay } from '../composables/contributions.js'

// Three.js is large, so it loads after the page; the flat map shows until then.
const Skyline = defineAsyncComponent({
  loader: () => import('./Skyline.vue'), loadingComponent: HeatMap, errorComponent: HeatMap, delay: 0,
})

defineProps({ weeks: { type: Number, required: true }, chart: { type: Boolean, default: true } })
defineEmits(['open'])
const { data } = useContributions()
const now = new Date()
const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
</script>

<template>
  <!-- Hidden when the data file is missing, such as in local development without a token. -->
  <button v-if="data" class="widget-card" aria-label="Open contributions" @click="$emit('open')">
    <strong>GitHub contributions</strong>
    <Skyline v-if="chart" :days="data.days" :weeks="weeks" />
    <span class="stats">
      <span><b>{{ data.latest.count }}</b>{{ data.latest.date === today ? 'today' : formatDay(data.latest.date).split(',')[0] }}</span>
      <span><b>{{ data.streak }}</b>day streak</span>
      <span><b>{{ data.total.toLocaleString('en-US') }}</b>past year</span>
    </span>
  </button>
</template>

<style scoped>
.widget-card { display: flex; flex-direction: column; gap: 10px; flex-shrink: 0; padding: 14px; border-radius: 22px; border: 1px solid rgb(255 255 255 / .18); background: rgb(15 18 35 / .55); backdrop-filter: blur(24px); color: #fff; text-align: left; font: inherit; font-size: 12px; cursor: pointer; --heat-0: rgb(255 255 255 / .12); }
.stats { display: flex; justify-content: space-between; opacity: .9; }
.stats span { display: flex; flex-direction: column; }
b { font-size: 18px; }
</style>
