<script setup>
import { onMounted, onUnmounted } from 'vue'
import { profile } from '../data/profile.js'

const emit = defineEmits(['done'])
let timer
onMounted(() => (timer = setTimeout(() => emit('done'), 2200)))
onUnmounted(() => clearTimeout(timer))
</script>

<template>
  <div class="boot" @click="emit('done')">
    <img :src="profile.avatar" alt="">
    <div class="bar"><div /></div>
  </div>
</template>

<style scoped>
.boot { position: fixed; inset: 0; z-index: 3000; background: #000; display: grid; place-content: center; justify-items: center; gap: 48px; }
img { width: 112px; height: 112px; border-radius: 50%; }
.bar { width: 220px; height: 6px; border-radius: 9px; background: #333; overflow: hidden; }
.bar div { height: 100%; background: #fff; animation: fill 2.1s cubic-bezier(.5, .1, .3, 1) both; }
@keyframes fill { from { width: 0; } 40% { width: 45%; } 65% { width: 62%; } to { width: 100%; } }
</style>
