<script setup>
import { computed } from 'vue'
import { describe, toWeeks } from '../composables/contributions.js'

const props = defineProps({ days: { type: Array, required: true }, weeks: { type: Number, required: true } })
defineEmits(['pick'])
const columns = computed(() => toWeeks(props.days, props.weeks))
</script>

<template>
  <div class="heatmap" :style="{ gridTemplateColumns: `repeat(${columns.length}, 1fr)` }">
    <div v-for="(week, i) in columns" :key="i">
      <span v-for="(day, j) in week" :key="j" :class="day ? `level-${day.level}` : 'blank'" :title="day ? describe(day) : null"
        @pointerenter="day && $emit('pick', day)" @click="day && $emit('pick', day)" />
    </div>
  </div>
</template>

<style scoped>
.heatmap { display: grid; gap: 2px; }
.heatmap > div { display: grid; grid-template-rows: repeat(7, auto); gap: 2px; align-content: start; }
span { aspect-ratio: 1; border-radius: 2px; }
.blank { visibility: hidden; }
</style>
