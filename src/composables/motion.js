import { reactive } from 'vue'
import Lenis from 'lenis'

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

let lenis = null
let rafId = 0
let started = false

const emitScroll = () => {
  const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  live.progress = Math.min(1, Math.max(0, live.scrollY / max))
  scrollSubscribers.forEach((fn) => fn(live))
}

const nativeScroll = () => {
  const y = window.scrollY
  live.velocity = y - live.scrollY
  live.scrollY = y
  emitScroll()
}

const raf = (time) => {
  lenis?.raf(time)
  rafId = requestAnimationFrame(raf)
}

const startLenis = () => {
  if (lenis || env.reducedMotion) return
  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    anchors: true,
  })
  lenis.on('scroll', ({ scroll, velocity }) => {
    live.scrollY = scroll
    live.velocity = velocity
    emitScroll()
  })
  window.removeEventListener('scroll', nativeScroll)
  rafId = requestAnimationFrame(raf)
}

const stopLenis = () => {
  if (!lenis) return
  cancelAnimationFrame(rafId)
  lenis.destroy()
  lenis = null
  window.addEventListener('scroll', nativeScroll, { passive: true })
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

  const onReduced = (event) => {
    env.reducedMotion = event.matches
    if (event.matches) stopLenis()
    else startLenis()
  }
  reducedQuery?.addEventListener?.('change', onReduced)
  finePointerQuery?.addEventListener?.('change', (event) => {
    env.finePointer = event.matches
  })

  startLenis()
  nativeScroll()
}

export function scrollToTop(immediate = true) {
  if (lenis) lenis.scrollTo(0, { immediate, force: true })
  else window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' })
}

export function scrollToTarget(target) {
  if (lenis) lenis.scrollTo(target, { offset: -90 })
  else document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' })
}

export function lockScroll(locked) {
  if (lenis) (locked ? lenis.stop() : lenis.start())
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

export function refreshScroll() {
  lenis?.resize()
  if (hasWindow) requestAnimationFrame(emitScroll)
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
