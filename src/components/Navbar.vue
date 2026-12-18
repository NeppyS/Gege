<template>
  <header class="site-nav" :class="{ 'is-scrolled': scrolled, 'is-open': isOpen }">
    <a class="skip-link mono" href="#main-content" @click.prevent="skipToContent">Skip to content</a>

    <div class="scroll-progress" aria-hidden="true">
      <span ref="progressRef"></span>
    </div>

    <nav class="nav-bar" aria-label="Primary navigation">
      <a
        v-magnetic="0.25"
        class="brand"
        href="/"
        :aria-current="activePage === 'home' ? 'page' : undefined"
        aria-label="Nephten Ilon — home"
        @click="closeMenu"
      >
        <span class="brand-mark" data-magnetic-inner>
          <span class="chrome-text">NI</span>
        </span>
        <span class="brand-text">
          <strong>{{ profile.shortName }} Ilon</strong>
          <small class="mono"><span class="status-dot"></span>online</small>
        </span>
      </a>

      <div
        ref="linksRef"
        class="nav-links"
        @pointerleave="hoverIndex = -1"
      >
        <span
          class="nav-indicator"
          :class="{ visible: indicator.visible }"
          :style="{ transform: `translateX(${indicator.x}px)`, width: `${indicator.w}px` }"
          aria-hidden="true"
        ></span>
        <a
          v-for="(link, index) in navLinks"
          :key="link.page"
          v-magnetic="0.18"
          :href="link.href"
          :aria-current="activePage === link.page ? 'page' : undefined"
          @pointerenter="hoverIndex = index"
          @focus="hoverIndex = index"
          @blur="hoverIndex = -1"
        >
          <span class="nav-num mono" aria-hidden="true">0{{ index + 1 }}</span>
          <span>{{ link.name }}</span>
        </a>
      </div>

      <div class="nav-actions">
        <a
          v-magnetic="0.3"
          class="icon-btn"
          :href="github.href"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub profile (opens in a new tab)"
        >
          <Github :size="16" stroke-width="1.8" />
        </a>
        <button
          v-magnetic="0.3"
          class="icon-btn theme-btn"
          type="button"
          :aria-label="`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`"
          @click="$emit('toggle-theme', $event)"
        >
          <Transition name="icon-swap" mode="out-in">
            <Sun v-if="theme === 'dark'" key="sun" :size="16" stroke-width="1.8" />
            <Moon v-else key="moon" :size="16" stroke-width="1.8" />
          </Transition>
        </button>
        <button
          ref="menuButtonRef"
          class="icon-btn menu-btn"
          type="button"
          :aria-expanded="isOpen"
          aria-controls="mobile-menu"
          :aria-label="isOpen ? 'Close menu' : 'Open menu'"
          @click="toggleMenu"
        >
          <span class="burger" :class="{ open: isOpen }" aria-hidden="true"><i></i><i></i></span>
        </button>
      </div>
    </nav>

    <Transition name="menu">
      <div
        v-if="isOpen"
        id="mobile-menu"
        class="mobile-menu"
        role="dialog"
        aria-modal="true"
        aria-label="Site menu"
      >
        <div class="mm-grid" aria-hidden="true"></div>
        <ul class="mm-links">
          <li v-for="(link, index) in allLinks" :key="link.page" :style="{ '--i': index }">
            <a
              :href="link.href"
              :aria-current="activePage === link.page ? 'page' : undefined"
              @click="closeMenu()"
            >
              <span class="mono">0{{ index + 1 }}</span>
              <strong>{{ link.name }}</strong>
            </a>
          </li>
        </ul>
        <div class="mm-footer">
          <p class="mono"><span class="status-dot"></span> {{ profile.availability }}</p>
          <div class="mm-socials">
            <a
              v-for="social in socials"
              :key="social.name"
              class="mono"
              :href="social.href"
              target="_blank"
              rel="noopener noreferrer"
            >
              {{ social.name }} ↗
            </a>
          </div>
        </div>
      </div>
    </Transition>
  </header>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { Github, Moon, Sun } from 'lucide-vue-next'
import { navLinks, profile, socials } from '../data/portfolio'
import { lockScroll, onScroll } from '../composables/motion'

defineOptions({ name: 'SiteNavbar' })

const props = defineProps({
  activePage: { type: String, default: 'home' },
  theme: { type: String, default: 'dark' },
})

defineEmits(['toggle-theme'])

const isOpen = ref(false)
const scrolled = ref(false)
const hoverIndex = ref(-1)
const linksRef = ref(null)
const progressRef = ref(null)
const menuButtonRef = ref(null)
const indicator = reactive({ x: 0, w: 0, visible: false })

const github = computed(() => socials.find((social) => social.name === 'GitHub'))
const allLinks = computed(() => [
  { name: 'Home', page: 'home', href: '/' },
  ...navLinks,
  { name: 'Photography', page: 'photography', href: '/photography' },
])

const updateIndicator = () => {
  const container = linksRef.value
  if (!container) return
  const anchors = [...container.querySelectorAll('a')]
  const activeIndex = navLinks.findIndex((link) => link.page === props.activePage)
  const index = hoverIndex.value >= 0 ? hoverIndex.value : activeIndex
  const target = anchors[index]
  if (!target) {
    indicator.visible = false
    return
  }
  indicator.x = target.offsetLeft
  indicator.w = target.offsetWidth
  indicator.visible = true
}

watch(() => [props.activePage, hoverIndex.value], () => nextTick(updateIndicator))

const toggleMenu = () => {
  isOpen.value = !isOpen.value
}

const closeMenu = (returnFocus = false) => {
  if (!isOpen.value) return
  isOpen.value = false
  if (returnFocus === true) menuButtonRef.value?.focus()
}

const onKey = (event) => {
  if (event.key === 'Escape') closeMenu(true)
}

watch(isOpen, (open) => {
  lockScroll(open)
  if (open) {
    window.addEventListener('keydown', onKey)
    nextTick(() => document.querySelector('#mobile-menu a')?.focus())
  } else {
    window.removeEventListener('keydown', onKey)
  }
})

const skipToContent = () => {
  const main = document.getElementById('main-content')
  main?.setAttribute('tabindex', '-1')
  main?.focus()
}

let offScroll
const onResize = () => {
  updateIndicator()
  if (window.innerWidth > 1000) closeMenu()
}

onMounted(() => {
  offScroll = onScroll(({ scrollY, progress }) => {
    scrolled.value = scrollY > 40
    if (progressRef.value) progressRef.value.style.transform = `scaleX(${progress})`
  })
  window.addEventListener('resize', onResize, { passive: true })
  document.fonts?.ready.then(updateIndicator)
  nextTick(updateIndicator)
})

onUnmounted(() => {
  offScroll?.()
  window.removeEventListener('resize', onResize)
  window.removeEventListener('keydown', onKey)
  lockScroll(false)
})
</script>

<style scoped>
.site-nav {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 200;
  pointer-events: none;
}

.skip-link {
  position: absolute;
  top: -60px;
  left: 16px;
  z-index: 10;
  border: 1px solid var(--line-strong);
  border-radius: 999px;
  background: var(--panel-solid);
  color: var(--ink);
  padding: 10px 16px;
  pointer-events: auto;
  transition: top 300ms var(--ease-out);
}

.skip-link:focus {
  top: 14px;
}

.scroll-progress {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 2px;
}

.scroll-progress span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--blue), var(--ice), #fff);
  box-shadow: 0 0 12px var(--glow);
  transform: scaleX(0);
  transform-origin: left;
}

.nav-bar {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 16px;
  margin: 14px auto 0;
  width: min(100% - 28px, 1320px);
  height: 58px;
  border: 1px solid transparent;
  border-radius: 999px;
  padding: 0 8px 0 8px;
  pointer-events: auto;
  transition:
    background-color 500ms var(--ease-out),
    border-color 500ms var(--ease-out),
    box-shadow 500ms var(--ease-out),
    width 600ms var(--ease-out);
}

.is-scrolled .nav-bar {
  width: min(100% - 28px, 1080px);
  border-color: var(--line);
  background: color-mix(in srgb, var(--bg) 70%, transparent);
  backdrop-filter: blur(18px) saturate(1.4);
  -webkit-backdrop-filter: blur(18px) saturate(1.4);
  box-shadow: 0 20px 50px -24px rgba(0, 0, 0, 0.6);
}

/* Brand */
.brand {
  justify-self: start;
  display: inline-flex;
  align-items: center;
  gap: 12px;
  padding: 4px 10px 4px 4px;
  border-radius: 999px;
}

.brand-mark {
  position: relative;
  display: grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border-radius: 50%;
  background:
    radial-gradient(circle at 30% 25%, rgba(255, 255, 255, 0.12), transparent 60%),
    var(--panel-solid);
  font-family: var(--display-font);
  font-size: 0.92rem;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.brand-mark::before {
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: 50%;
  background: var(--chrome-edge);
  content: '';
  -webkit-mask:
    linear-gradient(#000 0 0) content-box,
    linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  transition: transform 800ms var(--ease-out);
}

.brand:hover .brand-mark::before {
  transform: rotate(180deg);
}

.brand-text {
  display: grid;
  line-height: 1.1;
}

.brand-text strong {
  font-family: var(--display-font);
  font-size: 0.78rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  text-transform: uppercase;
}

.brand-text small {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 3px;
  color: var(--muted);
  font-size: 0.6rem;
}

.brand-text .status-dot {
  width: 6px;
  height: 6px;
}

/* Links */
.nav-links {
  position: relative;
  display: flex;
  align-items: center;
  gap: 2px;
  border: 1px solid var(--line);
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg-2) 60%, transparent);
  padding: 4px;
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.nav-indicator {
  position: absolute;
  top: 4px;
  bottom: 4px;
  left: 0;
  border-radius: 999px;
  background: var(--ink);
  opacity: 0;
  transition:
    transform 520ms var(--ease-out),
    width 520ms var(--ease-out),
    opacity 300ms ease;
}

.nav-indicator.visible {
  opacity: 1;
}

.nav-links a {
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border-radius: 999px;
  color: var(--muted);
  padding: 9px 15px;
  font-family: var(--mono-font);
  font-size: 0.7rem;
  font-weight: 500;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  transition: color 400ms var(--ease-out);
}

.nav-links a:hover,
.nav-links a:focus-visible {
  color: var(--bg);
}

.nav-links a[aria-current='page'] {
  color: var(--bg);
}

.nav-links:hover a[aria-current='page']:not(:hover) {
  color: var(--muted);
}

.nav-num {
  font-size: 0.56rem;
  opacity: 0.55;
}

/* Actions */
.nav-actions {
  justify-self: end;
  display: flex;
  gap: 6px;
}

.icon-btn {
  display: inline-grid;
  width: 42px;
  height: 42px;
  place-items: center;
  border: 1px solid var(--line-2);
  border-radius: 50%;
  background: color-mix(in srgb, var(--bg-2) 60%, transparent);
  color: var(--ink);
  transition:
    background-color 300ms ease,
    color 300ms ease,
    border-color 300ms ease;
}

.icon-btn:hover,
.icon-btn:focus-visible {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--bg);
}

.menu-btn {
  display: none;
}

.burger {
  position: relative;
  display: block;
  width: 16px;
  height: 10px;
}

.burger i {
  position: absolute;
  left: 0;
  width: 100%;
  height: 1.5px;
  border-radius: 2px;
  background: currentColor;
  transition:
    transform 500ms var(--ease-out),
    top 500ms var(--ease-out);
}

.burger i:first-child {
  top: 0;
}

.burger i:last-child {
  top: 8.5px;
}

.burger.open i:first-child {
  top: 4.25px;
  transform: rotate(45deg);
}

.burger.open i:last-child {
  top: 4.25px;
  transform: rotate(-45deg);
}

.icon-swap-enter-active,
.icon-swap-leave-active {
  transition:
    transform 300ms var(--ease-out),
    opacity 200ms ease;
}

.icon-swap-enter-from {
  opacity: 0;
  transform: rotate(-90deg) scale(0.5);
}

.icon-swap-leave-to {
  opacity: 0;
  transform: rotate(90deg) scale(0.5);
}

/* Mobile menu */
.mobile-menu {
  position: fixed;
  inset: 0;
  z-index: -1;
  display: grid;
  grid-template-rows: 1fr auto;
  overflow-y: auto;
  background: color-mix(in srgb, var(--bg) 94%, transparent);
  backdrop-filter: blur(22px);
  -webkit-backdrop-filter: blur(22px);
  padding: 110px var(--gutter) 36px;
  pointer-events: auto;
  clip-path: circle(150% at calc(100% - 40px) 40px);
}

.mm-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(var(--grid) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid) 1px, transparent 1px);
  background-size: 56px 56px;
  pointer-events: none;
}

.mm-links {
  position: relative;
  display: grid;
  align-content: center;
  gap: 4px;
}

.mm-links a {
  display: flex;
  align-items: baseline;
  gap: 18px;
  border-bottom: 1px solid var(--line);
  padding: 10px 0;
  color: var(--ink);
}

.mm-links a span {
  color: var(--blue-text);
  font-size: 0.7rem;
}

.mm-links strong {
  font-family: var(--display-font);
  font-size: clamp(2rem, 9vw, 3.4rem);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1;
  text-transform: uppercase;
}

.mm-links a[aria-current='page'] strong {
  background: var(--holo);
  background-size: 300% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  animation: holoShift 8s linear infinite;
}

.mm-links li {
  animation: mmIn 700ms var(--ease-out) both;
  animation-delay: calc(120ms + var(--i) * 55ms);
}

.mm-footer {
  position: relative;
  display: grid;
  gap: 16px;
  margin-top: 32px;
  color: var(--muted);
  animation: mmIn 700ms var(--ease-out) 500ms both;
}

.mm-footer p {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.64rem;
  line-height: 1.5;
}

.mm-socials {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 20px;
}

.mm-socials a {
  color: var(--ink);
  font-size: 0.7rem;
}

.menu-enter-active {
  transition: clip-path 700ms var(--ease-in-out);
}

.menu-leave-active {
  transition: clip-path 500ms var(--ease-in-out);
}

.menu-enter-from,
.menu-leave-to {
  clip-path: circle(0% at calc(100% - 40px) 40px);
}

@keyframes mmIn {
  from {
    opacity: 0;
    transform: translate3d(0, 30px, 0);
  }
}

@media (max-width: 1000px) {
  .nav-bar {
    grid-template-columns: 1fr auto;
  }

  .nav-links {
    display: none;
  }

  .menu-btn {
    display: inline-grid;
  }

  .is-open .nav-bar {
    border-color: transparent;
    background: transparent;
    box-shadow: none;
    backdrop-filter: none;
  }
}

@media (max-width: 420px) {
  .brand-text small {
    display: none;
  }
}
</style>
