<script setup>
import { profile } from '../data/profile.js'
import { useNow } from '../composables/system.js'

defineEmits(['login', 'shutdown', 'restart'])
const now = useNow()
</script>

<template>
  <div class="lock">
    <header>
      <p>{{ now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) }}</p>
      <time>{{ now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?[AP]M/, '') }}</time>
    </header>
    <button class="user" @click="$emit('login')">
      <img :src="profile.avatar" alt="">
      <strong>{{ profile.name }}</strong>
      <span>Click or tap to log in</span>
    </button>
    <footer>
      <button @click="$emit('shutdown')"><i>⏻</i>Shut Down</button>
      <button @click="$emit('restart')"><i>↻</i>Restart</button>
    </footer>
  </div>
</template>

<style scoped>
.lock { position: fixed; inset: 0; z-index: 2000; display: flex; flex-direction: column; align-items: center; justify-content: space-between; padding: max(6vh, env(safe-area-inset-top)) 16px max(4vh, env(safe-area-inset-bottom)); color: #fff; text-shadow: 0 1px 12px rgb(0 0 0 / .4); backdrop-filter: blur(6px); }
header { text-align: center; }
header p { margin: 0; font-size: 20px; font-weight: 600; }
time { font-size: clamp(64px, 14vh, 120px); font-weight: 700; line-height: 1.1; font-variant-numeric: tabular-nums; }
button { background: none; border: 0; color: inherit; cursor: pointer; text-shadow: inherit; }
.user { display: flex; flex-direction: column; align-items: center; gap: 6px; padding: 16px 28px; border-radius: 16px; transition: background .2s; }
.user:hover { background: rgb(255 255 255 / .15); }
.user img { width: 96px; height: 96px; border-radius: 50%; }
.user span { font-size: 12px; opacity: .75; }
footer { display: flex; gap: 56px; }
footer button { display: flex; flex-direction: column; align-items: center; font-size: 13px; opacity: .8; }
footer i { font-style: normal; font-size: 26px; }
</style>
