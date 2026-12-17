<script setup>
import { ref } from 'vue'
import BootScreen from './components/BootScreen.vue'
import LockScreen from './components/LockScreen.vue'
import Desktop from './components/Desktop.vue'
import SkylineWallpaper from './components/SkylineWallpaper.vue'
import PhoneHome from './components/PhoneHome.vue'
import { settings, wallpapers, useMedia } from './composables/system.js'
import { windows, openApp } from './composables/windows.js'

// Phones in either orientation, plus narrow windows.
const mobile = useMedia('(max-width: 760px), (pointer: coarse) and (max-height: 500px)')
const stage = ref('boot') // boot → lock → desktop, or off

function login() {
  stage.value = 'desktop'
  if (!mobile.value && !windows.length) openApp('terminal')
}
function shutdown() {
  windows.splice(0)
  stage.value = 'off'
}
function restart() {
  windows.splice(0)
  stage.value = 'boot'
}
</script>

<template>
  <div class="wallpaper" :style="{ background: wallpapers[settings.wallpaper].css }" />
  <SkylineWallpaper v-if="settings.wallpaper === 'skyline' && !mobile && (stage === 'lock' || stage === 'desktop')" :hover="stage === 'desktop'" />
  <Transition name="fade">
    <BootScreen v-if="stage === 'boot'" @done="stage = 'lock'" />
  </Transition>
  <Transition name="fade">
    <LockScreen v-if="stage === 'lock'" @login="login" @shutdown="shutdown" @restart="restart" />
  </Transition>
  <template v-if="stage === 'desktop'">
    <PhoneHome v-if="mobile" @lock="stage = 'lock'" />
    <Desktop v-else @lock="stage = 'lock'" @shutdown="shutdown" @restart="restart" />
  </template>
  <button v-if="stage === 'off'" class="off" aria-label="Power on" @click="stage = 'boot'">⏻</button>
</template>
