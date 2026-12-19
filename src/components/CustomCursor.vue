<template>
  <div
    v-if="enabled"
    class="cursor"
    :class="[`is-${mode}`, { 'is-hidden': hidden, 'is-down': down }]"
    aria-hidden="true"
  >
    <div ref="ringRef" class="cursor-ring">
      <span class="cursor-label">{{ label }}</span>
    </div>
    <div ref="dotRef" class="cursor-dot"></div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { env } from '../composables/motion'

defineOptions({ name: 'CustomCursor' })

const enabled = computed(() => env.finePointer && !env.reducedMotion)
const ringRef = ref(null)
const dotRef = ref(null)
const mode = ref('default')
const label = ref('')
const hidden = ref(true)
const down = ref(false)

let x = 0
let y = 0
let rx = 0
let ry = 0
let frame = 0
let active = false

const interactiveSelector =
  'a, button, [role="button"], summary, label, select, [data-cursor], .chip'

const tick = () => {
  rx += (x - rx) * 0.17
  ry += (y - ry) * 0.17
  if (dotRef.value) dotRef.value.style.transform = `translate3d(${x}px, ${y}px, 0)`
  if (ringRef.value) ringRef.value.style.transform = `translate3d(${rx}px, ${ry}px, 0)`
  frame = requestAnimationFrame(tick)
}

const onMove = (event) => {
  if (event.pointerType !== 'mouse') return
  x = event.clientX
  y = event.clientY
  if (hidden.value) {
    rx = x
    ry = y
    hidden.value = false
  }
}

const onOver = (event) => {
  const target = event.target instanceof Element ? event.target : null
  if (!target) return
  if (target.closest('input, textarea')) {
    mode.value = 'text'
    label.value = ''
    return
  }
  // The nearest interactive/labelled element wins (e.g. a button inside a draggable stage).
  const hit = target.closest(interactiveSelector)
  if (hit?.dataset.cursor) {
    mode.value = hit.dataset.cursor
    label.value = hit.dataset.cursorLabel || ''
    return
  }
  if (hit) {
    mode.value = 'link'
    label.value = ''
    return
  }
  mode.value = 'default'
  label.value = ''
}

const onDown = () => (down.value = true)
const onUp = () => (down.value = false)
const onLeave = () => (hidden.value = true)

const enable = () => {
  if (active) return
  active = true
  document.documentElement.classList.add('has-custom-cursor')
  window.addEventListener('pointermove', onMove, { passive: true })
  document.addEventListener('pointerover', onOver, { passive: true })
  window.addEventListener('pointerdown', onDown, { passive: true })
  window.addEventListener('pointerup', onUp, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  frame = requestAnimationFrame(tick)
}

const disable = () => {
  if (!active) return
  active = false
  document.documentElement.classList.remove('has-custom-cursor')
  window.removeEventListener('pointermove', onMove)
  document.removeEventListener('pointerover', onOver)
  window.removeEventListener('pointerdown', onDown)
  window.removeEventListener('pointerup', onUp)
  document.documentElement.removeEventListener('pointerleave', onLeave)
  cancelAnimationFrame(frame)
}

watch(enabled, (value) => (value ? enable() : disable()))
onMounted(() => enabled.value && enable())
onUnmounted(disable)
</script>

<style scoped>
.cursor {
  position: fixed;
  inset: 0;
  z-index: 10000;
  pointer-events: none;
  transition: opacity 300ms ease;
}

.cursor.is-hidden {
  opacity: 0;
}

.cursor-dot,
.cursor-ring {
  position: absolute;
  top: 0;
  left: 0;
  will-change: transform;
}

.cursor-dot::before {
  position: absolute;
  width: 6px;
  height: 6px;
  margin: -3px 0 0 -3px;
  border-radius: 50%;
  background: var(--ink);
  content: '';
  transition:
    transform 300ms var(--ease-out),
    opacity 200ms ease;
}

.cursor-ring::before {
  position: absolute;
  width: 38px;
  height: 38px;
  margin: -19px 0 0 -19px;
  border: 1px solid color-mix(in srgb, var(--ink) 55%, transparent);
  border-radius: 50%;
  content: '';
  transition:
    width 450ms var(--ease-out),
    height 450ms var(--ease-out),
    margin 450ms var(--ease-out),
    background-color 300ms ease,
    border-color 300ms ease,
    border-radius 450ms var(--ease-out),
    transform 300ms var(--ease-out);
}

.cursor-label {
  position: absolute;
  top: 0;
  left: 0;
  color: var(--bg);
  font-family: var(--mono-font);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  white-space: nowrap;
  opacity: 0;
  transform: translate(-50%, -50%) scale(0.6);
  transition:
    opacity 300ms ease,
    transform 450ms var(--ease-out);
}

/* Link hover: ring grows and fills */
.is-link .cursor-ring::before {
  width: 64px;
  height: 64px;
  margin: -32px 0 0 -32px;
  background: color-mix(in srgb, var(--ink) 10%, transparent);
  border-color: var(--ink);
}

.is-link .cursor-dot::before {
  transform: scale(0.4);
}

/* Labelled states: "view", "drag", "open" */
.is-view .cursor-ring::before,
.is-drag .cursor-ring::before,
.is-open .cursor-ring::before {
  width: 92px;
  height: 92px;
  margin: -46px 0 0 -46px;
  background: var(--ink);
  border-color: var(--ink);
}

.is-view .cursor-label,
.is-drag .cursor-label,
.is-open .cursor-label {
  opacity: 1;
  transform: translate(-50%, -50%) scale(1);
}

.is-view .cursor-dot::before,
.is-drag .cursor-dot::before,
.is-open .cursor-dot::before {
  opacity: 0;
}

/* Text inputs: ring collapses to a caret-like bar */
.is-text .cursor-ring::before {
  width: 2px;
  height: 26px;
  margin: -13px 0 0 -1px;
  border-radius: 2px;
  background: var(--ink);
}

.is-text .cursor-dot::before {
  opacity: 0;
}

.is-down .cursor-ring::before {
  transform: scale(0.8);
}
</style>
