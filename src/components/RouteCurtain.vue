<template>
  <div class="curtain" :class="`is-${state}`" aria-hidden="true">
    <div class="curtain-panel">
      <div class="curtain-scan"></div>
      <div class="curtain-info mono">
        <span class="curtain-path">→ {{ label }}</span>
        <span class="curtain-bar"><i></i></span>
        <span>loading module</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineOptions({ name: 'RouteCurtain' })

const state = ref('idle')
const label = ref('/')
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Slide the curtain over the page. Resolves once the page is fully covered. */
const cover = async (path) => {
  label.value = path === '/' ? '/HOME' : path.toUpperCase()
  state.value = 'cover'
  await wait(560)
}

/** Lift the curtain off the new page. */
const reveal = async () => {
  state.value = 'reveal'
  await wait(760)
  state.value = 'idle'
}

defineExpose({ cover, reveal })
</script>

<style scoped>
.curtain {
  position: fixed;
  inset: 0;
  z-index: 500;
  pointer-events: none;
}

.curtain-panel {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  overflow: hidden;
  background:
    linear-gradient(var(--grid-strong) 1px, transparent 1px) 0 0 / 56px 56px,
    linear-gradient(90deg, var(--grid-strong) 1px, transparent 1px) 0 0 / 56px 56px,
    var(--bg-2);
  border-top: 1px solid var(--line-strong);
  border-bottom: 1px solid var(--line-strong);
  transform: translate3d(0, 101%, 0);
  visibility: hidden;
}

.is-cover .curtain-panel {
  visibility: visible;
  pointer-events: auto;
  transform: translate3d(0, 0, 0);
  transition: transform 560ms var(--ease-in-out);
}

.is-reveal .curtain-panel {
  visibility: visible;
  transform: translate3d(0, -101%, 0);
  transition: transform 760ms var(--ease-in-out) 60ms;
}

.curtain-scan {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 45%, rgba(111, 143, 255, 0.16) 50%, transparent 55%);
  animation: scanY 1.1s linear infinite;
  animation-play-state: paused;
}

/* Only scan while the curtain is actually on screen. */
.curtain:not(.is-idle) .curtain-scan {
  animation-play-state: running;
}

.curtain-info {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 14px;
  color: var(--muted);
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.curtain-path {
  color: var(--ink);
  font-family: var(--display-font);
  font-size: clamp(1.4rem, 4vw, 2.6rem);
  font-weight: 800;
  letter-spacing: -0.02em;
}

.curtain-bar {
  width: 180px;
  height: 1px;
  overflow: hidden;
  background: var(--line-2);
}

.curtain-bar i {
  display: block;
  height: 100%;
  background: var(--blue-2);
  transform: scaleX(0);
  transform-origin: left;
}

.is-cover .curtain-bar i {
  transform: scaleX(1);
  transition: transform 520ms var(--ease-out) 80ms;
}
</style>
