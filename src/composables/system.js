import { reactive, ref, watchEffect, onMounted, onUnmounted } from 'vue'

export const wallpapers = {
  // Desktops draw the 3D contribution skyline over this gradient.
  skyline: { name: 'Commit City', css: 'radial-gradient(90% 80% at 50% 75%, #1c2b4a 0%, #0d1326 55%, #070a14 100%)' },
  aurora: { name: 'Aurora', css: 'radial-gradient(90% 70% at 15% 85%, #ff7a59 0%, transparent 60%), radial-gradient(80% 80% at 85% 15%, #3aa0ff 0%, transparent 60%), radial-gradient(70% 70% at 70% 80%, #a44cf0 0%, transparent 60%), #141a3d' },
  dusk: { name: 'Dusk', css: 'linear-gradient(45deg, #00265a, #a74a22)' },
  dunes: { name: 'Dunes', css: 'radial-gradient(120% 60% at 20% 100%, #c2562d 0 45%, transparent 46%), radial-gradient(130% 70% at 90% 105%, #e8935a 0 50%, transparent 51%), linear-gradient(180deg, #243b6b, #d98c8c 70%, #f4c58a)' },
  forest: { name: 'Forest', css: 'radial-gradient(80% 60% at 80% 90%, #7bd389 0%, transparent 60%), radial-gradient(90% 80% at 10% 20%, #1f7a8c 0%, transparent 65%), #06231d' },
}

function load() {
  try { return JSON.parse(localStorage.getItem('dz-settings-v2')) || {} } catch { return {} }
}

export const settings = reactive({ theme: 'dark', wallpaper: 'skyline', magnify: true, ...load() })
if (!wallpapers[settings.wallpaper]) settings.wallpaper = 'skyline'

watchEffect(() => {
  document.documentElement.dataset.theme = settings.theme
  try { localStorage.setItem('dz-settings-v2', JSON.stringify(settings)) } catch { /* private mode */ }
})

export function useNow() {
  const now = ref(new Date())
  let timer
  onMounted(() => { timer = setInterval(() => (now.value = new Date()), 1000) })
  onUnmounted(() => clearInterval(timer))
  return now
}

export function useMedia(query) {
  const list = window.matchMedia(query)
  const matches = ref(list.matches)
  const update = () => (matches.value = list.matches)
  onMounted(() => list.addEventListener('change', update))
  onUnmounted(() => list.removeEventListener('change', update))
  return matches
}
