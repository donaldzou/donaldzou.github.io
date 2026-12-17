<script setup>
import { defineAsyncComponent, ref } from 'vue'
import { describe, useContributions } from '../composables/contributions.js'

const Skyline = defineAsyncComponent(() => import('./Skyline.vue'))
defineProps({ hover: Boolean })
const { data } = useContributions()
const tip = ref(null)
</script>

<template>
  <div v-if="data" class="skyline-wallpaper">
    <Skyline :days="data.days" :weeks="54" wallpaper @pick="tip = $event && { ...$event.day, x: $event.x, y: $event.y }" />
    <p v-if="hover && tip" class="tip" :style="{ left: `${tip.x}px`, top: `${tip.y}px` }">{{ describe(tip) }}</p>
  </div>
</template>

<style scoped>
.skyline-wallpaper { position: fixed; inset: 0; z-index: -1; }
.tip { position: fixed; translate: -50% calc(-100% - 12px); margin: 0; padding: 5px 10px; border-radius: 7px; background: var(--panel); color: var(--text); font-size: 12px; white-space: nowrap; pointer-events: none; }
</style>
