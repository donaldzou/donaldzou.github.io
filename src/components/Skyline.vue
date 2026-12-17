<script setup>
import { nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/addons/controls/OrbitControls.js'
import HeatMap from './HeatMap.vue'
import { describe, toWeeks } from '../composables/contributions.js'
import { settings } from '../composables/system.js'

const props = defineProps({
  days: { type: Array, required: true },
  weeks: { type: Number, required: true },
  interactive: Boolean,
  wallpaper: Boolean,
})
const emit = defineEmits(['pick'])
const host = ref(null)
const failed = ref(false)
let cleanup = () => {}

function build() {
  const element = host.value
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, props.wallpaper ? 1.5 : 2))
  element.appendChild(renderer.domElement)

  const scene = new THREE.Scene()
  scene.add(new THREE.HemisphereLight(0xffffff, 0x445066, 2.2))
  const sun = new THREE.DirectionalLight(0xffffff, 1.6)
  sun.position.set(-6, 12, 8)
  scene.add(sun)

  const columns = toWeeks(props.days, props.weeks)
  const cells = columns.flatMap((week, x) => week.map((day, z) => day && { day, x, z })).filter(Boolean)
  const busiest = Math.max(1, ...cells.map((c) => c.day.count))
  // Square root keeps quiet days visible next to very busy ones.
  const tallest = props.wallpaper ? 9 : 6
  const heightOf = (count) => 0.2 + Math.sqrt(count / busiest) * tallest

  const geometry = new THREE.BoxGeometry(0.82, 1, 0.82).translate(0, 0.5, 0)
  const material = new THREE.MeshLambertMaterial()
  const bars = new THREE.InstancedMesh(geometry, material, cells.length)
  scene.add(bars)

  const dummy = new THREE.Object3D()
  function grow(progress) {
    cells.forEach((cell, i) => {
      // Each week starts a little after the one before it.
      const t = Math.min(1, Math.max(0, progress * 1.6 - (cell.x / columns.length) * 0.6))
      dummy.position.set(cell.x - (columns.length - 1) / 2, 0, cell.z - 3)
      dummy.scale.set(1, Math.max(0.05, heightOf(cell.day.count) * (1 - (1 - t) ** 3)), 1)
      dummy.updateMatrix()
      bars.setMatrixAt(i, dummy.matrix)
    })
    bars.instanceMatrix.needsUpdate = true
  }

  const colour = new THREE.Color()
  function paint() {
    const style = getComputedStyle(element)
    cells.forEach((cell, i) => {
      // Empty days use a solid grey: the CSS value is translucent.
      const value = cell.day.level
        ? style.getPropertyValue(`--heat-${cell.day.level}`).trim()
        : (settings.theme === 'light' && props.interactive ? '#d3d6dd' : '#3b4056')
      bars.setColorAt(i, colour.set(value))
    })
    bars.instanceColor.needsUpdate = true
  }

  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 500)
  const target = new THREE.Vector3(0, 1.5, 0)
  // The widget is viewed closer to head-on, so the bars fill its width.
  // The wallpaper is turned further, so the year runs diagonally across the screen.
  const azimuth = props.wallpaper ? -0.62 : props.interactive ? -0.5 : -0.24
  const polar = props.wallpaper || props.interactive ? 0.95 : 1.02
  const place = (angle, tilt = polar) => {
    camera.position.setFromSphericalCoords(100, tilt, angle).add(target)
    camera.lookAt(target)
  }

  // Frame the whole grid at the resting angle.
  function fit() {
    const { clientWidth: width, clientHeight: height } = element
    if (!width || !height) return
    renderer.setSize(width, height, false)
    const before = camera.position.clone()
    place(azimuth)
    camera.updateMatrixWorld()
    const min = new THREE.Vector2(Infinity, Infinity)
    const max = new THREE.Vector2(-Infinity, -Infinity)
    const corner = new THREE.Vector3()
    for (const x of [-columns.length / 2, columns.length / 2]) {
      for (const y of [0, tallest * 0.8]) {
        for (const z of [-3.5, 3.5]) {
          corner.set(x, y, z).applyMatrix4(camera.matrixWorldInverse)
          min.min(corner)
          max.max(corner)
        }
      }
    }
    // Screen space to keep clear. The wallpaper avoids the menu bar, Dock and desktop icons.
    const space = props.wallpaper ? { top: 60, right: 130, bottom: 100, left: 30 } : { top: 0, right: 0, bottom: 0, left: 0 }
    const safeWidth = width - space.left - space.right
    const safeHeight = height - space.top - space.bottom
    const scale = Math.max((max.x - min.x) / safeWidth, (max.y - min.y) / safeHeight) * 1.04
    const left = (min.x + max.x) / 2 - (space.left + safeWidth / 2) * scale
    const top = (min.y + max.y) / 2 + (space.top + safeHeight / 2) * scale
    Object.assign(camera, { left, right: left + width * scale, top, bottom: top - height * scale })
    camera.updateProjectionMatrix()
    if (before.lengthSq()) camera.position.copy(before)
    camera.lookAt(target)
    renderer.render(scene, camera)
  }

  let controls
  let touched = false
  if (props.interactive) {
    place(azimuth)
    controls = new OrbitControls(camera, renderer.domElement)
    controls.target.copy(target)
    controls.enablePan = false
    controls.minZoom = 0.6
    controls.maxZoom = 6
    controls.maxPolarAngle = 1.35
    controls.addEventListener('start', () => (touched = true))
  }

  const ray = new THREE.Raycaster()
  const pointer = new THREE.Vector2()
  function pick(event) {
    const box = renderer.domElement.getBoundingClientRect()
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2)
    ray.setFromCamera(pointer, camera)
    bars.boundingSphere = null
    const hit = ray.intersectObject(bars)[0]
    if (!hit) return null
    const { day } = cells[hit.instanceId]
    if (!props.wallpaper) {
      renderer.domElement.title = describe(day)
      emit('pick', day)
    }
    return day
  }

  // The wallpaper sits behind everything, so it listens on the window.
  const mouse = new THREE.Vector2()
  // Drag turns the city, scrolling zooms, and a double click puts it back.
  const turn = { yaw: 0, pitch: 0 }
  let drag = null
  const isBare = (event) => event.target.matches?.('html, body, #app, main')
  const cursor = (value) => (document.body.style.cursor = value)
  function follow(event) {
    if (drag) {
      turn.yaw = drag.yaw - (event.clientX - drag.x) * 0.006
      turn.pitch = Math.min(1.35, Math.max(0.2, polar + drag.pitch - (event.clientY - drag.y) * 0.004)) - polar
      emit('pick', null)
      return
    }
    mouse.set(event.clientX / innerWidth - 0.5, event.clientY / innerHeight - 0.5)
    const bare = isBare(event)
    const day = bare ? pick(event) : null
    cursor(bare ? 'grab' : '')
    emit('pick', day && { day, x: event.clientX, y: event.clientY })
  }
  function grab(event) {
    if (event.button !== 0 || !isBare(event)) return
    drag = { x: event.clientX, y: event.clientY, ...turn }
    cursor('grabbing')
  }
  function release() {
    if (!drag) return
    drag = null
    cursor('')
  }
  function zoom(event) {
    if (!isBare(event)) return
    camera.zoom = Math.min(4, Math.max(0.6, camera.zoom * Math.exp(-event.deltaY * 0.001)))
    camera.updateProjectionMatrix()
  }
  function reset(event) {
    if (!isBare(event)) return
    turn.yaw = turn.pitch = 0
    camera.zoom = 1
    camera.updateProjectionMatrix()
  }
  const listeners = { pointermove: follow, pointerdown: grab, pointerup: release, pointercancel: release, wheel: zoom, dblclick: reset }
  if (props.wallpaper) {
    for (const [type, handler] of Object.entries(listeners)) addEventListener(type, handler)
  } else {
    renderer.domElement.addEventListener('pointermove', pick)
    renderer.domElement.addEventListener('pointerdown', pick)
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  let start
  let drawn = 0
  const eased = new THREE.Vector2()
  function frame(time) {
    // 30 frames a second is plenty for a background.
    if (props.wallpaper && time - drawn < 32) return
    drawn = time
    start ??= time
    const elapsed = (time - start) / 1000
    if (elapsed < 1.6 || !bars.userData.grown) {
      grow(still ? 1 : Math.min(1, elapsed / 1.4))
      bars.userData.grown = elapsed >= 1.6
    }
    if (props.wallpaper) {
      if (!still) eased.lerp(mouse, 0.08)
      const sway = still || drag || turn.yaw ? 0 : Math.sin(elapsed * 0.15) * 0.025
      place(azimuth + turn.yaw + sway + eased.x * 0.1, polar + turn.pitch - eased.y * 0.06)
    } else if (!touched) {
      place(azimuth + (still ? 0 : Math.sin(elapsed * 0.35) * (props.interactive ? 0.14 : 0.07)))
    }
    renderer.render(scene, camera)
  }

  paint()
  grow(still ? 1 : 0)
  fit()
  const resize = new ResizeObserver(fit)
  resize.observe(element)
  // Stop drawing while hidden, for example when the window is minimized.
  const visible = new IntersectionObserver(([entry]) => renderer.setAnimationLoop(entry.isIntersecting ? frame : null))
  visible.observe(element)
  const unwatch = watch(() => settings.theme, async () => { await nextTick(); paint() })

  cleanup = () => {
    unwatch()
    for (const [type, handler] of Object.entries(listeners)) removeEventListener(type, handler)
    if (props.wallpaper) cursor('')
    resize.disconnect()
    visible.disconnect()
    renderer.setAnimationLoop(null)
    controls?.dispose()
    bars.dispose()
    geometry.dispose()
    material.dispose()
    renderer.dispose()
    renderer.forceContextLoss()
    renderer.domElement.remove()
  }
}

onMounted(() => {
  try { build() } catch (error) {
    console.warn('3D view unavailable, showing the flat heat map.', error)
    failed.value = true
  }
})
onUnmounted(() => cleanup())
</script>

<template>
  <HeatMap v-if="failed && !wallpaper" :days="days" :weeks="weeks" @pick="emit('pick', $event)" />
  <div v-else-if="!failed" ref="host" class="skyline" :class="{ interactive, wallpaper }" role="img" :aria-label="`3D chart of daily contributions over ${weeks} weeks`" />
</template>

<style scoped>
.skyline { position: relative; width: 100%; height: 120px; }
.skyline :deep(canvas) { position: absolute; inset: 0; width: 100%; height: 100%; }
.skyline.interactive { height: 300px; }
.skyline.wallpaper { height: 100%; }
@media (max-height: 740px) { .skyline:not(.interactive, .wallpaper) { height: 90px; } }
.interactive :deep(canvas) { cursor: grab; }
</style>
