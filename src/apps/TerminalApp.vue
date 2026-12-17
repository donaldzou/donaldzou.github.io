<script setup>
import { nextTick, onMounted, onUnmounted, ref } from 'vue'
import { profile } from '../data/profile.js'
import { getRepos, getCodingTime, getLanguages } from '../composables/stats.js'
import { settings, wallpapers } from '../composables/system.js'
import { getContributions, toWeeks } from '../composables/contributions.js'
import { apps } from './registry.js'

const props = defineProps({ mobile: Boolean })
const emit = defineEmits(['open', 'close'])

const prompt = `${profile.handle}@${profile.host} ~ %`
const lines = ref([{ text: `Last login: ${new Date().toDateString()} on ttys000` }])
const input = ref('')
const busy = ref(false)
const field = ref(null)
const scroller = ref(null)
const history = []
let cursor = 0
let alive = true

async function print(...texts) {
  for (const text of texts) lines.value.push(typeof text === 'string' ? { text } : text)
  await nextTick()
  if (scroller.value) scroller.value.scrollTop = scroller.value.scrollHeight
}

const help = () => print(
  "👋 Welcome to Donald's Terminal 👋",
  'Usage: ./donald --[option]',
  '  --intro       📖 About Donald',
  '  --education   🎓 Education',
  '  --jobs        💼 Work experience',
  '  --code        👨‍💻 Coding stats',
  '  --commits     🟩 Contribution heat map',
  "  --github      🤯 Open Donald's GitHub",
  "  --linkedin    🧢 Open Donald's LinkedIn",
  'Also: ls, cat, open <app>, neofetch, theme, whoami, date, history, clear, exit',
)

const openLink = (url) => {
  window.open(url, '_blank', 'noopener')
  return print({ text: `Opening ${url}`, href: url })
}

async function code() {
  print('Fetching stats…')
  const [repos, time, languages] = await Promise.allSettled([getRepos(), getCodingTime(), getLanguages()])
  if (repos.status === 'fulfilled') {
    const own = repos.value.filter((r) => !r.fork)
    const sum = (key) => own.reduce((total, r) => total + r[key], 0)
    print(`GitHub:  💡 ${own.length} repositories  🤩 ${sum('stargazers_count')} stars  🙋 ${sum('open_issues_count')} open issues  🍴 ${sum('forks_count')} forks`)
  } else print('GitHub stats are unavailable right now.')
  if (time.status === 'fulfilled') {
    print(`Coding:  ⏰ ${time.value.human_readable_total} total  ⏱ ${time.value.human_readable_daily_average} per day`)
  } else print('Coding time is unavailable right now.')
  if (languages.status === 'fulfilled') {
    const top = languages.value.filter((l) => l.percent >= 1)
    for (const l of top) print(`  ${l.name.padEnd(14).slice(0, 14)} ${'█'.repeat(Math.max(1, Math.round(l.percent / 4)))} ${Math.floor(l.percent)}%`)
    print(`  and ${languages.value.length - top.length} more…`)
  }
}

async function commits() {
  try {
    const { days, total, streak } = await getContributions()
    const columns = toWeeks(days, props.mobile ? 20 : 40)
    print(`${total} contributions in the past year, ${streak} day streak`)
    for (let row = 0; row < 7; row++) print({ cells: columns.map((week) => week[row]?.level) })
  } catch {
    print('Contribution data is unavailable right now.')
  }
}

const options = {
  '--help': help,
  '--intro': () => print('📖 Something about me', ...profile.about),
  '--education': () => print(...profile.education.flatMap((e) => [`🎓 ${e.school}`, `   ${e.degree}`, `   ${e.place} · ${e.period}`])),
  '--jobs': () => print(...profile.jobs.flatMap((j) => [`💼 ${j.title} @ ${j.company}`, `   ${j.place} · ${j.period}`, `   ${j.summary}`, ''])),
  '--code': code,
  '--commits': commits,
  '--github': () => openLink(profile.links.github),
  '--linkedin': () => openLink(profile.links.linkedin),
}

const files = {
  'Readme.md': () => print(`# ${profile.name}`, ...profile.about, 'Run ./donald --help to explore.'),
}

const commands = {
  './donald': ([option = '--help']) => (Object.hasOwn(options, option) ? options[option]() : print(`donald: unknown option: ${option}`)),
  help,
  ls: () => print('donald    Readme.md'),
  cat: ([name]) => (Object.hasOwn(files, name) ? files[name]() : print(`cat: ${name || ''}: No such file`)),
  whoami: () => print('visitor (but you are very welcome)'),
  date: () => print(new Date().toString()),
  echo: (args) => print(args.join(' ')),
  history: () => print(...history.map((c, i) => `  ${i + 1}  ${c}`)),
  clear: () => { lines.value = [] },
  exit: () => emit('close'),
  sudo: () => print('visitor is not in the sudoers file. This incident will be reported. 👀'),
  theme: () => { settings.theme = settings.theme === 'dark' ? 'light' : 'dark'; return print(`Appearance: ${settings.theme}`) },
  open: ([name = '']) => {
    const id = Object.keys(apps).find((key) => key === name.toLowerCase())
    if (!id) return print(`open: try one of: ${Object.keys(apps).join(', ')}`)
    emit('open', id)
    return print(`Opening ${apps[id].name}…`)
  },
  neofetch: () => print(
    `${profile.handle}@${profile.host}`, '-------------------------',
    'OS: donaldOS (in your browser)', 'Shell: zsh-ish', 'Framework: Vue 3',
    `Resolution: ${window.innerWidth}x${window.innerHeight}`, `Wallpaper: ${wallpapers[settings.wallpaper].name}`,
  ),
}

async function run(raw) {
  if (busy.value) return
  const command = raw.trim()
  input.value = ''
  print({ prompt: true, text: command })
  if (!command) return
  history.push(command)
  cursor = history.length
  const [name, ...args] = command.split(/\s+/)
  if (!Object.hasOwn(commands, name)) return print(`zsh: command not found: ${name}`)
  busy.value = true
  try { await commands[name](args) } finally {
    busy.value = false
    print()
  }
}

function recall(step) {
  cursor = Math.min(history.length, Math.max(0, cursor + step))
  input.value = history[cursor] || ''
}

function complete() {
  const value = input.value
  const pool = value.startsWith('./donald ') ? Object.keys(options).map((o) => `./donald ${o}`) : [...Object.keys(commands), ...Object.keys(files).map((f) => `cat ${f}`)]
  const found = pool.filter((c) => c.startsWith(value))
  if (found.length === 1) input.value = found[0]
  else if (found.length > 1 && value) print(found.join('    '))
}

const focus = () => { if (!window.getSelection().toString()) field.value?.focus({ preventScroll: true }) }

onMounted(async () => {
  if (!props.mobile) focus()
  // Type the first command, like the original site did.
  busy.value = true
  for (const char of './donald --help') {
    await new Promise((resolve) => setTimeout(resolve, 45))
    if (!alive) return
    input.value += char
  }
  busy.value = false
  run(input.value)
})
onUnmounted(() => (alive = false))
</script>

<template>
  <div class="terminal" @click="focus">
    <div ref="scroller" class="output" role="log">
      <div v-for="(line, i) in lines" :key="i" class="line">
        <span v-if="line.prompt" class="prompt">{{ `${prompt} ` }}</span>
        <a v-if="line.href" :href="line.href" target="_blank" rel="noopener">{{ line.text }}</a>
        <template v-else-if="line.cells">
          <span v-for="(level, j) in line.cells" :key="j" class="cell" :class="level === undefined ? '' : `level-${level}`" />
        </template>
        <template v-else>{{ line.text }}</template>
      </div>
      <form class="entry" @submit.prevent="run(input)">
        <label class="prompt" for="term-input">{{ mobile ? '%' : prompt }}</label>
        <input id="term-input" ref="field" v-model="input" :readonly="busy" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go"
          @keydown.up.prevent="recall(-1)" @keydown.down.prevent="recall(1)" @keydown.tab.exact="input && ($event.preventDefault(), complete())" @keydown.ctrl.l.prevent="lines = []">
      </form>
    </div>
    <div v-if="mobile" class="chips">
      <button v-for="option in ['intro', 'jobs', 'education', 'code', 'commits', 'github']" :key="option" @click.stop="run(`./donald --${option}`)">{{ option }}</button>
      <button @click.stop="run('clear')">clear</button>
    </div>
  </div>
</template>

<style scoped>
.terminal { height: 100%; display: flex; flex-direction: column; background: rgb(28 28 30 / .94); color: #f2f2f2; font: 13px/1.55 ui-monospace, "SF Mono", Menlo, Consolas, monospace; }
.output { flex: 1; overflow: auto; padding: 8px 12px; user-select: text; }
.line { white-space: pre-wrap; overflow-wrap: anywhere; min-height: 1.55em; }
.cell { display: inline-block; width: 1ch; height: 1ch; margin-right: 2px; border-radius: 2px; }
.line a { color: #6cb6ff; }
.prompt { color: #7ee787; white-space: nowrap; }
.entry { display: flex; gap: 8px; }
.entry input { flex: 1; min-width: 0; background: none; border: 0; outline: 0; color: inherit; font: inherit; caret-color: #fff; padding: 0; }
.chips { display: flex; gap: 8px; overflow-x: auto; padding: 8px 12px; flex-shrink: 0; }
.chips button { background: #3a3a3c; color: #fff; border: 0; border-radius: 999px; padding: 8px 14px; font: inherit; white-space: nowrap; }
@media (pointer: coarse) { .entry input { font-size: 16px; } }
</style>
