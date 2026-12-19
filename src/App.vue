<template>
  <div class="app-shell" :data-page="activePage">
    <BootLoader />
    <ParticleField :theme="theme" :intensity="activePage === 'graph' ? 0.35 : 1" />
    <!-- Single fixed overlay layer: vignette + scanlines + grain stacked inside. -->
    <div class="fx-overlay" aria-hidden="true">
      <div class="fx-vignette"></div>
      <div class="fx-scanlines"></div>
      <div class="fx-noise"></div>
    </div>
    <CustomCursor />
    <RouteCurtain ref="curtainRef" />

    <Navbar :active-page="activePage" :theme="theme" @toggle-theme="toggleTheme" />

    <main id="main-content" class="app-main">
      <component :is="pageComponent" :key="activePage" />
    </main>

    <SiteFooter v-if="activePage !== 'graph'" :key="`footer-${activePage}`" />
  </div>
</template>

<script setup>
import { computed, defineAsyncComponent, h, nextTick, onMounted, onUnmounted, ref } from 'vue'
import Navbar from './components/Navbar.vue'
import SiteFooter from './components/SiteFooter.vue'
import ParticleField from './components/ParticleField.vue'
import CustomCursor from './components/CustomCursor.vue'
import BootLoader from './components/BootLoader.vue'
import RouteCurtain from './components/RouteCurtain.vue'
import HomePage from './views/HomePage.vue'
import { navLinks, pageMeta, siteUrl } from './data/portfolio'
import { env, refreshScroll, scrollToTop } from './composables/motion'

// Route-level code splitting: only the home page ships in the entry chunk.
const loaders = {
  work: () => import('./views/WorkPage.vue'),
  graph: () => import('./views/GraphPage.vue'),
  writing: () => import('./views/WritingPage.vue'),
  about: () => import('./views/AboutPage.vue'),
  contact: () => import('./views/ContactPage.vue'),
  photography: () => import('./views/PhotographyPage.vue'),
}
const PageFallback = {
  name: 'PageFallback',
  render: () => h('div', { class: 'page-fallback mono', role: 'status' }, 'Loading module…'),
}
const pages = { home: HomePage }
Object.entries(loaders).forEach(([page, loader]) => {
  pages[page] = defineAsyncComponent({ loader, loadingComponent: PageFallback, delay: 120 })
})

const pageSlugs = ['home', ...navLinks.map((link) => link.page), 'photography']
const footerLinks = [...navLinks, { name: 'Photography', page: 'photography', href: '/photography' }]
const internalPaths = new Set(['/', ...footerLinks.map((link) => link.href)])
const themeStorageKey = 'portfolio-theme'

const activePage = ref('home')
const curtainRef = ref(null)
const pageComponent = computed(() => pages[activePage.value] || HomePage)
let navigating = false

/* ---------------- Theme ---------------- */
const getInitialTheme = () => {
  try {
    const stored = window.localStorage.getItem(themeStorageKey)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    // ignore
  }
  return 'dark'
}

const theme = ref(getInitialTheme())

const applyTheme = (nextTheme) => {
  theme.value = nextTheme
  document.documentElement.dataset.theme = nextTheme
  document.documentElement.style.colorScheme = nextTheme
}

const toggleTheme = (event) => {
  const nextTheme = theme.value === 'dark' ? 'light' : 'dark'
  try {
    window.localStorage.setItem(themeStorageKey, nextTheme)
  } catch {
    // The theme still changes even when storage is unavailable.
  }

  // Circular reveal from the toggle button via the View Transitions API.
  if (!document.startViewTransition || env.reducedMotion) {
    applyTheme(nextTheme)
    return
  }

  const x = event?.clientX ?? window.innerWidth - 60
  const y = event?.clientY ?? 40
  const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
  const transition = document.startViewTransition(() => applyTheme(nextTheme))
  transition.ready
    .then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(0.76, 0, 0.24, 1)', pseudoElement: '::view-transition-new(root)' },
      )
    })
    .catch(() => {})
}

applyTheme(theme.value)

/* ---------------- Meta ---------------- */
const setMeta = (selector, attr, value) => {
  const el = document.head.querySelector(selector)
  if (el) el.setAttribute(attr, value)
}

const updateMeta = (page) => {
  const meta = pageMeta[page] || pageMeta.home
  const url = page === 'home' ? `${siteUrl}/` : `${siteUrl}/${page}`
  document.title = meta.title
  setMeta('meta[name="description"]', 'content', meta.description)
  setMeta('meta[property="og:title"]', 'content', meta.title)
  setMeta('meta[property="og:description"]', 'content', meta.description)
  setMeta('meta[property="og:url"]', 'content', url)
  setMeta('meta[name="twitter:title"]', 'content', meta.title)
  setMeta('meta[name="twitter:description"]', 'content', meta.description)
  setMeta('link[rel="canonical"]', 'href', url)
}

/* ---------------- Routing (path + legacy hash) ---------------- */
const resolvePage = () => {
  const hashPage = window.location.hash.replace(/^#\/?/, '')
  const pathPage = window.location.pathname.replace(/^\/+|\/+$/g, '') || 'home'
  const nextPage = pageSlugs.includes(hashPage) ? hashPage : pathPage
  return pageSlugs.includes(nextPage) ? nextPage : 'home'
}

const commitPage = (page) => {
  activePage.value = page
  updateMeta(page)
  scrollToTop(true)
  nextTick(refreshScroll)
}

const transitionTo = async (page, path, fromClick = false) => {
  if (page === activePage.value) {
    // Re-clicking the current page's link returns to the top; in-page anchors are left alone.
    if (fromClick) scrollToTop(false)
    return
  }
  if (navigating) return
  navigating = true

  const curtain = curtainRef.value
  const animate = curtain && !env.reducedMotion
  try {
    // Fetch the route chunk while the curtain is closing.
    const preload = loaders[page]?.().catch(() => {})
    if (animate) await Promise.all([curtain.cover(path), preload])
    else await preload
    commitPage(page)
    await nextTick()
    if (animate) await curtain.reveal()
  } finally {
    navigating = false
  }
}

const syncPageFromPath = () => {
  transitionTo(resolvePage(), window.location.pathname)
}

const handleInternalNavigation = (event) => {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return
  }

  const target = event.target instanceof Element ? event.target : event.target?.parentElement
  const anchor = target?.closest('a')

  if (!anchor || anchor.target || anchor.hasAttribute('download')) return
  if (anchor.getAttribute('href')?.startsWith('#')) return

  const url = new URL(anchor.href)
  if (url.origin !== window.location.origin || !internalPaths.has(url.pathname)) return

  event.preventDefault()
  if (url.pathname !== window.location.pathname || window.location.hash) {
    window.history.pushState({}, '', url.pathname)
  }
  transitionTo(resolvePage(), url.pathname, true)
}

onMounted(() => {
  // Initial route: no curtain, the boot loader covers the first paint.
  commitPage(resolvePage())
  window.addEventListener('popstate', syncPageFromPath)
  window.addEventListener('hashchange', syncPageFromPath)
  document.addEventListener('click', handleInternalNavigation)
})

onUnmounted(() => {
  window.removeEventListener('popstate', syncPageFromPath)
  window.removeEventListener('hashchange', syncPageFromPath)
  document.removeEventListener('click', handleInternalNavigation)
})
</script>

<style scoped>
.app-shell {
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  overflow-x: clip;
  color: var(--ink);
}

.app-main {
  position: relative;
  z-index: 2;
  flex: 1;
}

:deep(.page-fallback) {
  display: grid;
  min-height: 100svh;
  place-items: center;
  color: var(--muted);
}
</style>
