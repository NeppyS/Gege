import { env, whenBooted } from '../composables/motion'

/**
 * v-reveal="'up'" | v-reveal="{ type: 'clip', delay: 120, stagger: 80 }"
 * With `stagger`, every direct child marked [data-reveal-item] is revealed in sequence.
 */
let observer
// observed element -> set of reveal callbacks (several clip reveals may share a parent)
const targets = new Map()
const owners = new WeakMap() // directive element -> { target, reveal }

// Fully clipped elements have no visible area, so IntersectionObserver never
// reports them. For clip-path reveals we observe the parent instead.
const CLIP_TYPES = new Set(['clip', 'wipe'])

const getObserver = () => {
  if (observer) return observer
  observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        // Reveal on entry, or if it is already above the viewport (e.g. restored scroll).
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return
        targets.get(entry.target)?.forEach((reveal) => reveal())
        targets.delete(entry.target)
        observer.unobserve(entry.target)
      })
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  )
  return observer
}

const normalize = (value) => {
  if (!value) return { type: 'up' }
  if (typeof value === 'string') return { type: value }
  return { type: 'up', ...value }
}

export default {
  mounted(el, binding) {
    const options = normalize(binding.value)
    const items = options.stagger ? [...el.querySelectorAll('[data-reveal-item]')] : [el]

    items.forEach((item, index) => {
      item.dataset.reveal = item.dataset.revealType || options.type
      const delay = (options.delay || 0) + (options.stagger ? index * options.stagger : 0)
      item.style.setProperty('--reveal-delay', `${delay}ms`)
    })

    const reveal = () =>
      items.forEach((item) => {
        item.classList.add('is-in')
        // Once finished, hand transitions back to the element's own styles.
        const delay = parseFloat(item.style.getPropertyValue('--reveal-delay')) || 0
        setTimeout(() => item.classList.add('is-done'), delay + 1200)
      })

    if (env.reducedMotion || typeof IntersectionObserver === 'undefined') {
      items.forEach((item) => item.classList.add('is-in', 'is-done'))
      return
    }

    const target = CLIP_TYPES.has(options.type) && el.parentElement ? el.parentElement : el
    owners.set(el, { target, reveal })
    whenBooted(() => {
      if (!owners.has(el)) return
      if (!targets.has(target)) targets.set(target, new Set())
      targets.get(target).add(reveal)
      getObserver().observe(target)
    })
  },
  unmounted(el) {
    const owner = owners.get(el)
    if (!owner) return
    owners.delete(el)
    const set = targets.get(owner.target)
    set?.delete(owner.reveal)
    if (set && !set.size) {
      targets.delete(owner.target)
      observer?.unobserve(owner.target)
    }
  },
}
