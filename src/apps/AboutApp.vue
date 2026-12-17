<script setup>
import { profile } from '../data/profile.js'
import { openApp } from '../composables/windows.js'
defineEmits(['open'])
</script>

<template>
  <div class="page about">
    <img class="about-avatar" :src="profile.avatar" alt="">
    <h1>{{ profile.name }}</h1>
    <p class="muted">{{ profile.tagline }} · {{ profile.location }}</p>
    <p v-for="line in profile.about" :key="line">{{ line }}</p>
    <div class="actions">
      <a class="button primary" :href="profile.links.github" target="_blank" rel="noopener">GitHub</a>
      <a class="button" :href="profile.links.linkedin" target="_blank" rel="noopener">LinkedIn</a>
      <button class="button" @click="$emit('open', 'projects')">See projects</button>
    </div>
    <h2>Education</h2>
    <div class="cards">
      <article v-for="item in profile.education" :key="item.school" class="card">
        <strong>{{ item.school }}</strong>
        <span>{{ item.degree }}</span>
        <span class="muted">{{ item.place }} · {{ item.period }}</span>
      </article>
    </div>
  </div>
</template>

<style scoped>
.about { text-align: center; }
.about-avatar { width: 112px; height: 112px; border-radius: 50%; }
.actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; margin: 20px 0 8px; }
.cards { display: grid; gap: 10px; text-align: left; }
.card { display: flex; flex-direction: column; }
</style>
