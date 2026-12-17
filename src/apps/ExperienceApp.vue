<script setup>
import { ref } from 'vue'
import { profile } from '../data/profile.js'

const selected = ref(0)
</script>

<template>
  <div class="split">
    <nav class="sidebar" aria-label="Positions">
      <p class="sidebar-title">Experience</p>
      <button v-for="(job, i) in profile.jobs" :key="job.title + job.company" :class="{ active: i === selected }" @click="selected = i">
        <strong>{{ job.company }}</strong>
        <small>{{ job.title }}</small>
      </button>
    </nav>
    <article class="page">
      <h1>{{ profile.jobs[selected].title }}</h1>
      <p><strong>{{ profile.jobs[selected].company }}</strong></p>
      <p class="muted">{{ profile.jobs[selected].place }} · {{ profile.jobs[selected].period }}</p>
      <p>{{ profile.jobs[selected].summary }}</p>
    </article>
  </div>
</template>
