// Saves the GitHub contribution calendar to public/contributions.json.
// Needs GITHUB_TOKEN. In CI a failure stops the deploy, so the last good site stays up.
import { writeFile } from 'node:fs/promises'

const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE']
const query = `query($login: String!) {
  user(login: $login) { contributionsCollection { contributionCalendar {
    totalContributions
    weeks { contributionDays { date contributionCount contributionLevel } }
  } } }
}`

const token = process.env.GITHUB_TOKEN
if (!token) {
  console.warn('GITHUB_TOKEN is not set, skipping contributions.')
  process.exit(process.env.CI ? 1 : 0)
}

const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'User-Agent': 'contributions-build' },
  body: JSON.stringify({ query, variables: { login: 'donaldzou' } }),
  signal: AbortSignal.timeout(20000),
})
const body = await response.json()
const calendar = body.data?.user?.contributionsCollection.contributionCalendar
if (!calendar?.weeks.length) {
  throw new Error(`GitHub returned ${response.status}: ${JSON.stringify(body.errors ?? body.message)}`)
}

const days = calendar.weeks.flatMap((week) => week.contributionDays).map((day) => ({
  date: day.date,
  count: day.contributionCount,
  level: LEVELS.indexOf(day.contributionLevel),
}))
await writeFile(new URL('../public/contributions.json', import.meta.url),
  JSON.stringify({ total: calendar.totalContributions, days }))
console.log(`Saved ${days.length} days, ${calendar.totalContributions} contributions.`)
