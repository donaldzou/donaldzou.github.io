<script setup>
import { settings, wallpapers } from '../composables/system.js'
import { profile } from '../data/profile.js'
</script>

<template>
  <div class="page">
    <h2>Appearance</h2>
    <div class="row">
      <button v-for="theme in ['light', 'dark']" :key="theme" class="button" :class="{ primary: settings.theme === theme }" @click="settings.theme = theme">
        {{ theme === 'light' ? 'Light' : 'Dark' }}
      </button>
    </div>
    <h2>Wallpaper</h2>
    <div class="row">
      <button v-for="(paper, key) in wallpapers" :key="key" class="swatch" :class="{ active: settings.wallpaper === key }" :aria-pressed="settings.wallpaper === key" @click="settings.wallpaper = key">
        <span :style="{ background: paper.css }" />{{ paper.name }}
      </button>
    </div>
    <p class="muted">Commit City draws your contributions in 3D on desktop screens. Drag to turn it, scroll to zoom, double-click to reset.</p>
    <h2>Dock</h2>
    <label class="row"><input v-model="settings.magnify" type="checkbox"> Magnification (desktop)</label>
    <h2>Previous version</h2>
    <a class="button" :href="profile.links.oldSite">Visit the old site</a>
  </div>
</template>

<style scoped>
.row { display: flex; flex-wrap: wrap; gap: 10px; align-items: center; }
.swatch { display: flex; flex-direction: column; gap: 4px; align-items: center; background: none; border: 0; color: inherit; font-size: 12px; cursor: pointer; }
.swatch span { width: 96px; height: 60px; border-radius: 8px; border: 3px solid transparent; }
.swatch.active span { border-color: var(--accent); }
</style>
