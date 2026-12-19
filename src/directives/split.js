import { env, whenBooted } from '../composables/motion'

/**
 * v-split — splits an element's text into word/char spans for a staggered
 * mask reveal. Keeps an accessible label so screen readers read the whole text.
 * Options: { delay, immediate, glitch, chars }
 */
let observer
const handlers = new WeakMap()

const getObserver = () => {
  if (observer) return observer
  observer = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        // Reveal on entry, or if it is already above the viewport (e.g. restored scroll).
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return
        handlers.get(entry.target)?.()
        observer.unobserve(entry.target)
      }),
    { threshold: 0.2, rootMargin: '0px 0px -6% 0px' },
  )
  return observer
}

const buildSplit = (el, byWord) => {
  const text = el.textContent.replace(/\s+/g, ' ').trim()
  el.setAttribute('aria-label', text)
  if (el.classList.contains('glitch')) el.dataset.text = text

  const lines = el.dataset.lines ? el.dataset.lines.split('|') : [text]
  let charIndex = 0
  el.textContent = ''

  lines.forEach((lineText, lineIndex) => {
    const line = document.createElement('span')
    line.className = 'split-line'
    line.setAttribute('aria-hidden', 'true')
    const extraClass = el.dataset[`line${lineIndex}`]
    if (extraClass) line.classList.add(...extraClass.split(' '))

    lineText
      .trim()
      .split(' ')
      .forEach((word, wordIndex, words) => {
        const wordEl = document.createElement('span')
        wordEl.className = 'split-word'
        if (byWord) {
          // One animated span per word: far fewer elements to style and animate.
          const charEl = document.createElement('span')
          charEl.className = 'split-char'
          charEl.textContent = word
          charEl.style.setProperty('--i', charIndex++ * 3)
          wordEl.appendChild(charEl)
          line.appendChild(wordEl)
          if (wordIndex < words.length - 1) line.appendChild(document.createTextNode(' '))
          return
        }
        ;[...word].forEach((char) => {
          const charEl = document.createElement('span')
          charEl.className = 'split-char'
          charEl.textContent = char
          charEl.style.setProperty('--i', charIndex++)
          wordEl.appendChild(charEl)
        })
        line.appendChild(wordEl)
        if (wordIndex < words.length - 1) line.appendChild(document.createTextNode(' '))
      })

    el.appendChild(line)
  })
}

const glitch = (el) => {
  if (!el.classList.contains('glitch') || env.reducedMotion) return
  el.classList.add('is-glitching')
  setTimeout(() => el.classList.remove('is-glitching'), 400)
}

export default {
  mounted(el, binding) {
    const options = binding.value || {}
    if (options.delay) el.style.setProperty('--split-delay', `${options.delay}ms`)
    // Per-character splits are reserved for the above-the-fold titles; headings revealed
    // while scrolling split by word so scrolling doesn't animate hundreds of spans.
    buildSplit(el, options.chars === undefined ? !options.immediate : !options.chars)

    const show = () => {
      el.classList.add('is-split-in')
      if (options.glitch) setTimeout(() => glitch(el), (options.delay || 0) + 700)
    }

    if (env.reducedMotion) {
      el.classList.add('is-split-in')
      return
    }

    handlers.set(el, show)
    whenBooted(() => {
      if (!handlers.has(el)) return
      if (options.immediate) requestAnimationFrame(() => requestAnimationFrame(show))
      else getObserver().observe(el)
    })
  },
  unmounted(el) {
    observer?.unobserve(el)
    handlers.delete(el)
  },
}
