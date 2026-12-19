import { reactive } from 'vue'

/**
 * Shared motion environment. One scroll listener and one pointer listener feed
 * every effect on the page (particles, parallax, HUD) instead of each component
 * attaching its own.
 */
const hasWindow = typeof window !== 'undefined'
const mq = (query) => (hasWindow && window.matchMedia ? window.matchMedia(query) : null)

const reducedQuery = mq('(prefers-reduced-motion: reduce)')
const finePointerQuery = mq('(hover: hover) and (pointer: fine)')

export const env = reactive({
  reducedMotion: !!reducedQuery?.matches,
  finePointer: !!finePointerQuery?.matches,
  lowPower:
    hasWindow &&
    ((navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) ||
      (navigator.deviceMemory && navigator.deviceMemory <= 4)),
  pageVisible: hasWindow ? document.visibilityState !== 'hidden' : true,
})

/** Non-reactive hot values (read every frame — kept out of Vue reactivity on purpose). */
export const live = {
  scrollY: 0,
  velocity: 0,
  progress: 0,
  pointerX: hasWindow ? window.innerWidth / 2 : 0,
  pointerY: hasWindow ? window.innerHeight / 2 : 0,
  pointerActive: false,
}

const scrollSubscribers = new Set()
export const onScroll = (fn) => {
  scrollSubscribers.add(fn)
  return () => scrollSubscribers.delete(fn)
}

let started = false
let scrollQueued = false

// Cached so scroll frames never force a synchronous layout just to read scrollHeight.
let maxScroll = 1
const measureScroll = () => {
  maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
}

const emitScroll = () => {
  const max = maxScroll
  live.progress = Math.min(1, Math.max(0, live.scrollY / max))
  scrollSubscribers.forEach((fn) => fn(live))
}

// Native, compositor-threaded scrolling. (A JS smooth-scroll library was tried and
// removed: it moved every scroll frame onto the main thread and made the page feel laggy.)
// Subscribers run at most once per animation frame.
const flushScroll = () => {
  scrollQueued = false
  const y = window.scrollY
  live.velocity = y - live.scrollY
  live.scrollY = y
  emitScroll()
}

const nativeScroll = () => {
  if (scrollQueued) return
  scrollQueued = true
  requestAnimationFrame(flushScroll)
}

export function startMotion() {
  if (started || !hasWindow) return
  started = true

  window.addEventListener('scroll', nativeScroll, { passive: true })
  window.addEventListener(
    'pointermove',
    (event) => {
      live.pointerX = event.clientX
      live.pointerY = event.clientY
      live.pointerActive = event.pointerType === 'mouse'
    },
    { passive: true },
  )
  document.documentElement.addEventListener('pointerleave', () => {
    live.pointerActive = false
  })
  document.addEventListener('visibilitychange', () => {
    env.pageVisible = document.visibilityState !== 'hidden'
  })

  reducedQuery?.addEventListener?.('change', (event) => {
    env.reducedMotion = event.matches
  })
  finePointerQuery?.addEventListener?.('change', (event) => {
    env.finePointer = event.matches
  })

  window.addEventListener('resize', measureScroll, { passive: true })
  if (window.ResizeObserver) new ResizeObserver(measureScroll).observe(document.body)
  measureScroll()
  flushScroll()
}

const smooth = () => (env.reducedMotion ? 'instant' : 'smooth')

export function scrollToTop(immediate = true) {
  window.scrollTo({ top: 0, behavior: immediate ? 'instant' : smooth() })
}

export function scrollToTarget(target) {
  document.querySelector(target)?.scrollIntoView({ behavior: smooth() })
}

export function lockScroll(locked) {
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

export function refreshScroll() {
  if (!hasWindow) return
  measureScroll()
  requestAnimationFrame(flushScroll)
}

/* ---------- Boot gate: intro animations wait for the loader to clear ---------- */
env.booted = false
const bootWaiters = []

export function whenBooted(fn) {
  if (env.booted) fn()
  else bootWaiters.push(fn)
}

export function markBooted() {
  if (env.booted) return
  env.booted = true
  bootWaiters.splice(0).forEach((fn) => fn())
}
