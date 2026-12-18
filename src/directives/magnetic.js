import { env } from '../composables/motion'

/**
 * v-magnetic — pulls the element (and an optional inner [data-magnetic-inner])
 * toward the pointer while hovered, then eases back. Driven by rAF on the
 * independent `translate` property, so it never fights CSS transitions or
 * transforms set by other effects.
 * Value: strength (default 0.35)
 */
const state = new WeakMap()

export default {
  mounted(el, binding) {
    if (!env.finePointer || env.reducedMotion) return
    const strength = typeof binding.value === 'number' ? binding.value : 0.35
    const inner = el.querySelector('[data-magnetic-inner]')
    let tx = 0
    let ty = 0
    let x = 0
    let y = 0
    let frame = 0
    let running = false

    const tick = () => {
      x += (tx - x) * 0.18
      y += (ty - y) * 0.18
      el.style.translate = `${x.toFixed(2)}px ${y.toFixed(2)}px`
      if (inner) inner.style.translate = `${(x * 0.45).toFixed(2)}px ${(y * 0.45).toFixed(2)}px`
      if (Math.abs(tx - x) > 0.05 || Math.abs(ty - y) > 0.05) {
        frame = requestAnimationFrame(tick)
      } else {
        running = false
        if (!tx && !ty) {
          el.style.translate = ''
          if (inner) inner.style.translate = ''
        }
      }
    }

    const kick = () => {
      if (running) return
      running = true
      frame = requestAnimationFrame(tick)
    }

    const onMove = (event) => {
      const rect = el.getBoundingClientRect()
      tx = (event.clientX - (rect.left + rect.width / 2) + x) * strength
      ty = (event.clientY - (rect.top + rect.height / 2) + y) * strength
      kick()
    }

    const onLeave = () => {
      tx = 0
      ty = 0
      kick()
    }

    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    state.set(el, { onMove, onLeave, stop: () => cancelAnimationFrame(frame) })
  },
  unmounted(el) {
    const s = state.get(el)
    if (!s) return
    s.stop()
    el.removeEventListener('pointermove', s.onMove)
    el.removeEventListener('pointerleave', s.onLeave)
  },
}
