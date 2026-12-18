<template>
  <div ref="rootRef" class="marquee" :class="[{ 'is-paused': !inView, reverse }, variant]" aria-hidden="true">
    <div class="marquee-track" :style="{ animationDuration: `${duration}s` }">
      <template v-for="copy in 2" :key="copy">
        <span v-for="(word, index) in words" :key="`${copy}-${index}`" class="marquee-item">
          <span :class="{ 'outline-text': variant === 'big' && index % 2 === 1 }">{{ word }}</span>
          <ChromeStar :size="variant === 'big' ? 34 : 16" />
        </span>
      </template>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import ChromeStar from './decor/ChromeStar.vue'

defineOptions({ name: 'MarqueeBand' })
defineProps({
  words: { type: Array, required: true },
  duration: { type: Number, default: 40 },
  reverse: { type: Boolean, default: false },
  variant: { type: String, default: 'small' },
})

const rootRef = ref(null)
const inView = ref(false)
let io

onMounted(() => {
  io = new IntersectionObserver(([entry]) => (inView.value = entry.isIntersecting))
  io.observe(rootRef.value)
})
onUnmounted(() => io?.disconnect())
</script>

<style scoped>
.marquee {
  position: relative;
  overflow: hidden;
  border-block: 1px solid var(--line);
  mask-image: linear-gradient(90deg, transparent, #000 8%, #000 92%, transparent);
}

.marquee-track {
  display: flex;
  width: max-content;
  animation: marquee linear infinite;
}

.reverse .marquee-track {
  animation-direction: reverse;
}

.is-paused .marquee-track {
  animation-play-state: paused;
}

.marquee-item {
  display: inline-flex;
  align-items: center;
  gap: 28px;
  padding: 16px 14px;
  color: var(--muted);
  font-family: var(--mono-font);
  font-size: 0.78rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  white-space: nowrap;
}

.big .marquee-item {
  gap: 40px;
  padding: 26px 20px;
  color: var(--ink);
  font-family: var(--display-font);
  font-size: clamp(2.4rem, 7vw, 6.5rem);
  font-weight: 800;
  letter-spacing: -0.03em;
}

.big .outline-text {
  -webkit-text-stroke: 1px var(--ink-2);
}
</style>
