<template>
  <div
    v-if="visible"
    class="boot"
    :class="{ 'is-leaving': leaving }"
    role="status"
    aria-live="polite"
    :aria-label="`Loading portfolio, ${progress} percent`"
  >
    <div class="boot-grid" aria-hidden="true"></div>
    <div class="boot-scan" aria-hidden="true"></div>

    <div class="boot-core">
      <div class="boot-mark" aria-hidden="true">
        <svg viewBox="0 0 120 120" class="boot-ring">
          <circle cx="60" cy="60" r="56" />
          <circle cx="60" cy="60" r="56" class="boot-ring-progress" :style="{ strokeDashoffset: dash }" />
        </svg>
        <span class="boot-initials chrome-text">NI</span>
      </div>

      <div class="boot-meta">
        <p class="boot-title">NEPHTEN.SYS</p>
        <p class="boot-sub mono">systems portfolio · build {{ buildTag }}</p>
      </div>

      <ol class="boot-log mono" aria-hidden="true">
        <li v-for="(line, index) in shownLines" :key="index">
          <span class="boot-prompt">&gt;</span> {{ line.text }}
          <span class="boot-ok" :class="{ done: line.done }">{{ line.done ? 'ok' : '··' }}</span>
        </li>
      </ol>

      <div class="boot-bar" aria-hidden="true">
        <span :style="{ transform: `scaleX(${progress / 100})` }"></span>
      </div>
      <p class="boot-count mono" aria-hidden="true">
        <span>{{ String(progress).padStart(3, '0') }}</span>%
      </p>
    </div>

    <div class="boot-shutter top" aria-hidden="true"></div>
    <div class="boot-shutter bottom" aria-hidden="true"></div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { env, lockScroll, markBooted } from '../composables/motion'

defineOptions({ name: 'BootLoader' })

const SESSION_KEY = 'nep-booted'
const lines = [
  'init kernel :: nephten.sys',
  'mount modules :: erp · dms · pos',
  'link knowledge graph',
  'calibrate render pipeline',
]

const visible = ref(true)
const leaving = ref(false)
const progress = ref(0)
const shownLines = ref([])
const buildTag = new Date().getFullYear().toString().slice(2) + '.12'

const dash = computed(() => 352 - (352 * progress.value) / 100)

let frame = 0
let target = 8
let timers = []

const alreadyBooted = () => {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1'
  } catch {
    return false
  }
}

const finish = () => {
  try {
    sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    // Storage may be unavailable in private mode — loader simply replays.
  }
  leaving.value = true
  lockScroll(false)
  // Let the shutters start opening before intro animations fire underneath.
  timers.push(setTimeout(markBooted, 260))
  timers.push(setTimeout(() => (visible.value = false), 1100))
}

const animate = () => {
  const gap = target - progress.value
  progress.value = gap <= 2 ? target : Math.min(100, Math.ceil(progress.value + gap * 0.12))
  const stage = Math.min(lines.length, Math.floor(progress.value / (100 / lines.length)) + 1)
  while (shownLines.value.length < stage) shownLines.value.push({ text: lines[shownLines.value.length], done: false })
  shownLines.value.forEach((line, index) => {
    line.done = progress.value >= ((index + 1) * 100) / lines.length - 2
  })

  if (progress.value >= 100) {
    timers.push(setTimeout(finish, 220))
    return
  }
  frame = requestAnimationFrame(animate)
}

onMounted(() => {
  // Revisit in the same session, or reduced motion: skip the sequence entirely.
  if (alreadyBooted() || env.reducedMotion) {
    visible.value = false
    markBooted()
    return
  }

  lockScroll(true)
  frame = requestAnimationFrame(animate)

  // Progress is driven by real readiness (fonts + window load), with a ceiling
  // so a slow asset can never hold the site hostage.
  const fonts = document.fonts?.ready ?? Promise.resolve()
  const loaded =
    document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }))

  target = 45
  fonts.then(() => (target = Math.max(target, 72)))
  Promise.all([fonts, loaded]).then(() => (target = 100))
  timers.push(setTimeout(() => (target = 100), 2400))
})

onUnmounted(() => {
  cancelAnimationFrame(frame)
  timers.forEach(clearTimeout)
})
</script>

<style scoped>
.boot {
  position: fixed;
  inset: 0;
  z-index: 9000;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: #050608;
  color: #eef0f4;
  transition:
    background-color 600ms var(--ease-in-out) 200ms,
    visibility 0s linear 1100ms;
}

.boot.is-leaving {
  background: transparent;
  visibility: hidden;
}

.boot-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(150, 170, 255, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(150, 170, 255, 0.06) 1px, transparent 1px);
  background-size: 48px 48px;
  mask-image: radial-gradient(circle at 50% 50%, #000 10%, transparent 70%);
}

.boot-scan {
  position: absolute;
  inset: 0;
  background: linear-gradient(
    180deg,
    transparent 0%,
    rgba(111, 143, 255, 0.08) 48%,
    rgba(185, 205, 255, 0.22) 50%,
    transparent 52%
  );
  animation: scanY 2.2s linear infinite;
}

.boot-core {
  position: relative;
  z-index: 2;
  display: grid;
  justify-items: center;
  gap: 22px;
  width: min(420px, 86vw);
  transition:
    opacity 400ms ease,
    transform 700ms var(--ease-in-out),
    filter 400ms ease;
}

.boot-grid,
.boot-scan {
  transition: opacity 300ms ease;
}

.is-leaving .boot-grid,
.is-leaving .boot-scan {
  opacity: 0;
}

.is-leaving .boot-core {
  opacity: 0;
  filter: blur(6px);
  transform: scale(1.08);
}

.boot-mark {
  position: relative;
  display: grid;
  width: 120px;
  height: 120px;
  place-items: center;
}

.boot-ring {
  position: absolute;
  inset: 0;
  transform: rotate(-90deg);
}

.boot-ring circle {
  fill: none;
  stroke: rgba(214, 224, 255, 0.12);
  stroke-width: 1;
}

.boot-ring .boot-ring-progress {
  stroke: #8ea6ff;
  stroke-width: 1.5;
  stroke-dasharray: 352;
  transition: stroke-dashoffset 120ms linear;
}

.boot-initials {
  font-family: var(--display-font);
  font-size: 2.6rem;
  font-weight: 800;
  letter-spacing: -0.04em;
}

.boot-meta {
  text-align: center;
}

.boot-title {
  font-family: var(--display-font);
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: 0.32em;
}

.boot-sub {
  margin-top: 6px;
  color: #98a0ad;
  font-size: 0.64rem;
}

.boot-log {
  display: grid;
  gap: 6px;
  width: 100%;
  min-height: 92px;
  color: #98a0ad;
  font-size: 0.68rem;
  text-transform: lowercase;
}

.boot-log li {
  display: flex;
  gap: 8px;
  animation: logIn 300ms var(--ease-out) both;
}

.boot-prompt {
  color: #6f8fff;
}

.boot-ok {
  margin-left: auto;
  color: #5b6270;
}

.boot-ok.done {
  color: #4ade80;
}

.boot-bar {
  width: 100%;
  height: 1px;
  overflow: hidden;
  background: rgba(214, 224, 255, 0.12);
}

.boot-bar span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, #3d6bff, #b9cdff, #fff);
  transform-origin: left;
}

.boot-count {
  justify-self: end;
  color: #98a0ad;
  font-size: 0.7rem;
}

.boot-count span {
  color: #eef0f4;
}

.boot-shutter {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 1;
  height: 50%;
  background: #050608;
  transition: transform 900ms var(--ease-in-out) 120ms;
}

.boot-shutter.top {
  top: 0;
  border-bottom: 1px solid rgba(214, 224, 255, 0.16);
}

.boot-shutter.bottom {
  bottom: 0;
  border-top: 1px solid rgba(214, 224, 255, 0.16);
}

.is-leaving .boot-shutter.top {
  transform: translateY(-101%);
}

.is-leaving .boot-shutter.bottom {
  transform: translateY(101%);
}

@keyframes logIn {
  from {
    opacity: 0;
    transform: translateX(-8px);
  }
}
</style>
