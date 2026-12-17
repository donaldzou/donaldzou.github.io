<script setup>
defineProps({ id: { type: String, required: true } })
</script>

<template>
  <span class="app-icon" :class="id" aria-hidden="true">
    <img v-if="id === 'wgdashboard'" src="/img/wgd.png" alt="" draggable="false">
    <img v-else-if="id === 'hitscounter'" src="/img/hitscounter.png" alt="" draggable="false">
    <svg v-else viewBox="0 0 64 64">
      <g v-if="id === 'about'" fill="#fff"><circle cx="32" cy="24" r="11" /><path d="M11 54c2-13 11-18 21-18s19 5 21 18z" /></g>
      <g v-else-if="id === 'experience'">
        <path fill="none" stroke="#fff" stroke-width="4" d="M24 20v-5a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v5" />
        <rect x="10" y="20" width="44" height="32" rx="6" fill="#fff" />
        <path fill="none" stroke="#a5672f" stroke-width="3" d="M10 34h44" /><rect x="27" y="30" width="10" height="8" rx="2" fill="#a5672f" />
      </g>
      <g v-else-if="id === 'projects'" fill="#fff">
        <path d="M9 18a5 5 0 0 1 5-5h11l6 7h19a5 5 0 0 1 5 5v3H9z" opacity=".7" /><rect x="9" y="25" width="46" height="27" rx="5" />
      </g>
      <g v-else-if="id === 'contributions'">
        <rect v-for="n in 9" :key="n" :x="11 + ((n - 1) % 3) * 15" :y="11 + Math.floor((n - 1) / 3) * 15" width="12" height="12" rx="3" fill="#39d353" :opacity="[.3, .6, 1, .8, .3, .6, .5, 1, .8][n - 1]" />
      </g>
      <g v-else-if="id === 'terminal'" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <path d="m14 20 11 9-11 9" /><path d="M31 41h16" />
      </g>
      <g v-else-if="id === 'settings'" fill="none" stroke="#3d4148">
        <circle cx="32" cy="32" r="19" stroke-width="7" stroke-dasharray="7.5 7.42" /><circle cx="32" cy="32" r="14" stroke-width="6" /><circle cx="32" cy="32" r="4" stroke-width="4" />
      </g>
      <path v-else-if="id === 'github'" fill="#fff" transform="translate(10 10) scale(2.75)" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38l-.01-1.49c-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48l-.01 2.2c0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z" />
      <text v-else-if="id === 'linkedin'" x="32" y="46" text-anchor="middle" font-size="40" font-weight="800" fill="#fff" font-family="Helvetica, Arial, sans-serif">in</text>
    </svg>
  </span>
</template>
