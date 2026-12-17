import { profile } from '../data/profile.js'

const cache = new Map()

// Failed requests are dropped from the cache so the next call retries.
function once(key, load) {
  if (!cache.has(key)) {
    cache.set(key, load().catch((error) => { cache.delete(key); throw error }))
  }
  return cache.get(key)
}

// WakaTime share links only support JSONP from the browser.
function jsonp(url, timeout = 8000) {
  return new Promise((resolve, reject) => {
    const callback = `jsonp_${Date.now()}_${Math.random().toString(36).slice(2)}`
    const script = document.createElement('script')
    const done = () => { clearTimeout(timer); delete window[callback]; script.remove() }
    const fail = () => { done(); reject(new Error('WakaTime is unavailable')) }
    const timer = setTimeout(fail, timeout)
    window[callback] = (data) => { done(); resolve(data) }
    script.onerror = fail
    script.src = `${url}?callback=${callback}`
    document.head.appendChild(script)
  })
}

export const getRepos = () => once('repos', async () => {
  const response = await fetch(`https://api.github.com/users/${profile.handle}/repos?per_page=100`, {
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`GitHub returned ${response.status}`)
  return response.json()
})

export const getCodingTime = () => once('time', async () => (await jsonp(profile.wakatime.total)).data.grand_total)
export const getLanguages = () => once('languages', async () => (await jsonp(profile.wakatime.languages)).data)
