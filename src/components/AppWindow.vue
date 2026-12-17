<script setup>
import { computed } from 'vue'
import { apps } from '../apps/registry.js'
import { activeWindow, closeWindow, focusWindow, openApp } from '../composables/windows.js'

const props = defineProps({ win: { type: Object, required: true } })
const app = computed(() => apps[props.win.id])

const style = computed(() => props.win.maximized
  ? { left: '0px', top: '28px', width: '100%', height: 'calc(100% - 28px - 88px)', zIndex: props.win.z }
  : { left: `${props.win.x}px`, top: `${props.win.y}px`, width: `${props.win.width}px`, height: `${props.win.height}px`, zIndex: props.win.z })

function drag(event, apply) {
  if (event.button !== 0 || props.win.maximized) return
  const target = event.currentTarget
  const start = { ...props.win, px: event.clientX, py: event.clientY }
  target.setPointerCapture(event.pointerId)
  const move = (e) => apply(start, e.clientX - start.px, e.clientY - start.py)
  const stop = () => {
    target.removeEventListener('pointermove', move)
    target.removeEventListener('lostpointercapture', stop)
  }
  target.addEventListener('pointermove', move)
  target.addEventListener('lostpointercapture', stop)
}

// Keep part of the title bar reachable.
const moveWindow = (e) => {
  if (e.target.closest('button')) return
  drag(e, (s, dx, dy) => {
    props.win.x = Math.min(innerWidth - 80, Math.max(80 - s.width, s.x + dx))
    props.win.y = Math.min(innerHeight - 60, Math.max(28, s.y + dy))
  })
}
const resize = (e) => drag(e, (s, dx, dy) => {
  props.win.width = Math.max(360, s.width + dx)
  props.win.height = Math.max(240, s.height + dy)
})
</script>

<template>
  <section class="window" :class="{ inactive: activeWindow !== win, maximized: win.maximized, minimized: win.minimized, dark: app.dark }" :style="style" :aria-label="app.name" @pointerdown="focusWindow(win)">
    <header @pointerdown="moveWindow" @dblclick="win.maximized = !win.maximized">
      <div class="lights" @dblclick.stop>
        <button class="close" aria-label="Close" @click="closeWindow(win.id)">×</button>
        <button class="min" aria-label="Minimize" @click.stop="win.minimized = true">−</button>
        <button class="max" aria-label="Zoom" @click="win.maximized = !win.maximized">+</button>
      </div>
      <h2>{{ app.name }}</h2>
    </header>
    <div class="body">
      <component :is="app.component" @open="openApp" @close="closeWindow(win.id)" />
    </div>
    <div v-if="!win.maximized" class="grip" @pointerdown.stop="resize" />
  </section>
</template>

<style scoped>
.window { position: fixed; display: flex; flex-direction: column; overflow: hidden; border-radius: 12px; background: var(--window); color: var(--text); border: 1px solid var(--line); box-shadow: 0 24px 70px rgb(0 0 0 / .45); backdrop-filter: blur(40px) saturate(1.8); }
.window.maximized { border-radius: 0; }
.window.inactive { box-shadow: 0 8px 28px rgb(0 0 0 / .3); }
header { position: relative; display: flex; align-items: center; height: 36px; flex-shrink: 0; padding: 0 12px; background: var(--titlebar); border-bottom: 1px solid var(--line); touch-action: none; }
.dark header { background: #3a3a3c; color: #ddd; }
h2 { position: absolute; inset: 0; margin: 0; line-height: 36px; text-align: center; font-size: 13px; pointer-events: none; }
.lights { display: flex; gap: 8px; z-index: 1; }
.lights button { width: 12px; height: 12px; padding: 0; border: 0; border-radius: 50%; font: 700 11px/12px sans-serif; color: transparent; cursor: default; }
.lights:hover button, .lights button:focus-visible { color: rgb(0 0 0 / .6); }
.close { background: #ff5f57; }
.min { background: #febc2e; }
.max { background: #28c840; }
.inactive .lights:not(:hover) button { background: #8e8e93; }
.body { flex: 1; min-height: 0; overflow: auto; }
.grip { position: absolute; right: 0; bottom: 0; width: 16px; height: 16px; cursor: nwse-resize; touch-action: none; }
</style>
