import { markRaw, defineAsyncComponent } from 'vue'
import { profile } from '../data/profile.js'

const lazy = (loader) => markRaw(defineAsyncComponent(loader))

export const apps = {
  about: { name: 'About Me', width: 620, height: 520, component: lazy(() => import('./AboutApp.vue')) },
  experience: { name: 'Experience', width: 820, height: 540, component: lazy(() => import('./ExperienceApp.vue')) },
  projects: { name: 'Projects', width: 860, height: 580, component: lazy(() => import('./ProjectsApp.vue')) },
  contributions: { name: 'Contributions', width: 800, height: 660, component: lazy(() => import('./ContributionsApp.vue')) },
  terminal: { name: 'Terminal', width: 760, height: 480, dark: true, component: lazy(() => import('./TerminalApp.vue')) },
  settings: { name: 'Settings', width: 560, height: 460, component: lazy(() => import('./SettingsApp.vue')) },
  wgdashboard: { name: 'WGDashboard', href: profile.links.wgdashboard },
  hitscounter: { name: 'HitsCounter', href: profile.links.hitscounter },
  github: { name: 'GitHub', href: profile.links.github },
  linkedin: { name: 'LinkedIn', href: profile.links.linkedin },
}

export const dockApps = ['about', 'experience', 'projects', 'terminal', 'settings', '|', 'wgdashboard', 'hitscounter', 'github', 'linkedin']
