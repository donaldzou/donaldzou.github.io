<script setup>
import { computed, onMounted, ref } from 'vue'
import { getRepos } from '../composables/stats.js'
import { profile } from '../data/profile.js'
import AppIcon from '../components/AppIcon.vue'

const repos = ref([])
const state = ref('loading')
const query = ref('')

const shown = computed(() => {
  const q = query.value.trim().toLowerCase()
  return repos.value.filter((r) => `${r.name} ${r.description || ''} ${r.language || ''}`.toLowerCase().includes(q))
})

async function load() {
  state.value = 'loading'
  try {
    repos.value = (await getRepos())
      .filter((r) => !r.fork)
      .sort((a, b) => b.stargazers_count - a.stargazers_count)
    state.value = 'ready'
  } catch {
    state.value = 'error'
  }
}
onMounted(load)
</script>

<template>
  <div class="page">
    <article v-for="project in profile.projects" :key="project.id" class="card featured">
      <AppIcon :id="project.id" />
      <div>
        <strong>{{ project.name }}</strong>
        <p class="muted">{{ project.summary }}</p>
        <a class="button primary" :href="project.url" target="_blank" rel="noopener">Website</a>
        <a class="button" :href="project.repo" target="_blank" rel="noopener">GitHub</a>
      </div>
    </article>
    <input v-model="query" class="search" type="search" placeholder="Search repositories" aria-label="Search repositories">
    <p v-if="state === 'loading'" class="muted">Loading from GitHub…</p>
    <div v-else-if="state === 'error'">
      <p>GitHub couldn't be reached just now.</p>
      <button class="button" @click="load">Try again</button>
      <a class="button" :href="profile.links.github" target="_blank" rel="noopener">Open GitHub</a>
    </div>
    <template v-else>
      <p v-if="!shown.length" class="muted">No repositories match.</p>
      <div class="grid">
        <a v-for="repo in shown" :key="repo.id" class="card repo" :href="repo.html_url" target="_blank" rel="noopener">
          <strong>{{ repo.name }}</strong>
          <span class="muted">{{ repo.description || 'No description' }}</span>
          <small>{{ repo.language || '—' }} · ★ {{ repo.stargazers_count }} · ⑂ {{ repo.forks_count }}</small>
        </a>
      </div>
    </template>
  </div>
</template>

<style scoped>
.featured { display: flex; gap: 14px; margin-bottom: 14px; }
.featured .app-icon { width: 56px; height: 56px; flex-shrink: 0; }
.featured p { margin: 2px 0 10px; }
.featured .button { margin-right: 8px; }
.grid { display: grid; gap: 10px; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); }
.repo { display: flex; flex-direction: column; gap: 6px; }
.repo span { flex: 1; overflow-wrap: anywhere; }
</style>
