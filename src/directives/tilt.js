import { env } from '../composables/motion'

/**
 * v-tilt — 3D perspective tilt following the pointer, eased with rAF.
 * Writes --glare-x/--glare-y so CSS can paint a moving highlight.
 * Uses the individual `rotate`-free transform on the element only while
 * hovering; nothing inline is left behind afterwards.
 * Options: { max: degrees }
 */
const state = new WeakMap()

export default {
  mounted(el, binding) {
    if (!env.finePointer || env.reducedMotion) return
    const { max = 8 } = binding.value || {}
    let rect = null
    let trx = 0
    let try_ = 0
    let rx = 0
    let ry = 0
    let frame = 0
    let running = false

    const tick = () => {
      rx += (trx - rx) * 0.12
      ry += (try_ - ry) * 0.12
      el.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`
      if (Math.abs(trx - rx) > 0.01 || Math.abs(try_ - ry) > 0.01) {
        frame = requestAnimationFrame(tick)
      } else {
        running = false
        if (!trx && !try_) el.style.transform = ''
      }
    }

    const kick = () => {
      if (running) return
      running = true
      frame = requestAnimationFrame(tick)
    }

    const onEnter = () => {
      rect = el.getBoundingClientRect()
    }

    const onMove = (event) => {
      if (!rect) rect = el.getBoundingClientRect()
      const px = (event.clientX - rect.left) / rect.width
      const py = (event.clientY - rect.top) / rect.height
      trx = (0.5 - py) * max * 2
      try_ = (px - 0.5) * max * 2
      el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`)
      el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`)
      kick()
    }

    const onLeave = () => {
      rect = null
      trx = 0
      try_ = 0
      kick()
    }

    el.addEventListener('pointerenter', onEnter)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    state.set(el, { onEnter, onMove, onLeave, stop: () => cancelAnimationFrame(frame) })
  },
  unmounted(el) {
    const s = state.get(el)
    if (!s) return
    s.stop()
    el.removeEventListener('pointerenter', s.onEnter)
    el.removeEventListener('pointermove', s.onMove)
    el.removeEventListener('pointerleave', s.onLeave)
  },
}
