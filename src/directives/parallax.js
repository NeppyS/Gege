import { env, live, onScroll } from '../composables/motion'

/**
 * v-parallax="0.15" — translates the element on scroll relative to the
 * viewport centre. Only runs while the element is near the viewport.
 */
const state = new WeakMap()

export default {
  mounted(el, binding) {
    if (env.reducedMotion) return
    const speed = typeof binding.value === 'number' ? binding.value : 0.12
    let visible = false
    let offsetTop = 0
    let height = 0

    const measure = () => {
      const rect = el.getBoundingClientRect()
      offsetTop = rect.top + live.scrollY - (parseFloat(el.dataset.parallaxShift) || 0)
      height = rect.height
    }

    const update = () => {
      if (!visible) return
      const center = offsetTop + height / 2 - (live.scrollY + window.innerHeight / 2)
      const shift = -center * speed
      el.dataset.parallaxShift = shift
      el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
        if (visible) {
          measure()
          update()
        }
      },
      { rootMargin: '20% 0px 20% 0px' },
    )
    io.observe(el)

    const off = onScroll(update)
    window.addEventListener('resize', measure, { passive: true })
    el.style.willChange = 'transform'
    state.set(el, { io, off, measure })
  },
  unmounted(el) {
    const s = state.get(el)
    if (!s) return
    s.io.disconnect()
    s.off()
    window.removeEventListener('resize', s.measure)
  },
}
