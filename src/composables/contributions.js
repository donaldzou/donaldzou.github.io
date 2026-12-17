import { onMounted, ref, shallowRef } from 'vue'

let request

export function getContributions() {
  request ??= fetch('/contributions.json')
    .then((response) => response.json())
    .then(summarise)
    .catch((error) => { request = undefined; throw error })
  return request
}

export const formatDay = (date) =>
  new Date(`${date}T00:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })

export const describe = (day) => `${day.count} contribution${day.count === 1 ? '' : 's'} on ${formatDay(day.date)}`

// Columns of seven days, Sunday first, for the most recent `count` weeks.
export function toWeeks(days, count) {
  const cells = [...Array(new Date(`${days[0].date}T00:00:00`).getDay()).fill(null), ...days]
  const weeks = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks.slice(-count)
}

function summarise({ total, days }) {
  const latest = days.at(-1)
  // An empty latest day doesn't end a streak: the day isn't over yet.
  let i = latest.count ? days.length - 1 : days.length - 2
  let streak = 0
  while (i >= 0 && days[i].count) { streak++; i-- }
  return { total, days, latest, streak }
}

export function useContributions() {
  const data = shallowRef(null)
  const failed = ref(false)
  onMounted(async () => {
    try { data.value = await getContributions() } catch { failed.value = true }
  })
  return { data, failed }
}
