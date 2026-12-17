import { reactive, computed } from 'vue'
import { apps } from '../apps/registry.js'

export const windows = reactive([])
let topZ = 10

export const activeWindow = computed(() =>
  windows.filter((w) => !w.minimized).sort((a, b) => b.z - a.z)[0])

export function focusWindow(win) {
  if (win.z !== topZ) win.z = ++topZ
}

export function openApp(id) {
  const app = apps[id]
  if (!app) return
  if (app.href) { window.open(app.href, '_blank', 'noopener'); return }
  let win = windows.find((w) => w.id === id)
  if (win) {
    win.minimized = false
  } else {
    const width = Math.min(app.width, window.innerWidth - 40)
    const height = Math.min(app.height, window.innerHeight - 140)
    const offset = (windows.length % 5) * 28
    // Open beside the desktop widget when the screen has room for both and the icons.
    const clear = width + 372 + 116 <= window.innerWidth ? 372 : 12
    windows.push({
      id, width, height, z: 0, minimized: false, maximized: false,
      x: Math.max(clear, (window.innerWidth - width) / 2 + offset - 56),
      y: Math.max(36, (window.innerHeight - height) / 2 - 40 + offset),
    })
    win = windows[windows.length - 1]
  }
  focusWindow(win)
}

export function closeWindow(id) {
  const index = windows.findIndex((w) => w.id === id)
  if (index >= 0) windows.splice(index, 1)
}
