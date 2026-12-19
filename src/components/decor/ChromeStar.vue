<template>
  <!-- The spin runs on an HTML wrapper: transform animations on <svg> elements aren't
       GPU-composited in Chrome, they restyle and repaint on the main thread every frame. -->
  <span class="chrome-star-wrap" :class="{ spin }" aria-hidden="true">
  <svg
    class="chrome-star"
    :width="size"
    :height="size"
    viewBox="0 0 100 100"
    aria-hidden="true"
    focusable="false"
  >
    <defs>
      <linearGradient :id="gid" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#ffffff" />
        <stop offset="0.35" stop-color="#9aa1b0" />
        <stop offset="0.5" stop-color="#f4f6fa" />
        <stop offset="0.7" stop-color="#5e6575" />
        <stop offset="1" stop-color="#dfe3ea" />
      </linearGradient>
    </defs>
    <path
      d="M50 0 C54 34 66 46 100 50 C66 54 54 66 50 100 C46 66 34 54 0 50 C34 46 46 34 50 0 Z"
      :fill="`url(#${gid})`"
    />
  </svg>
  </span>
</template>

<script setup>
import { useId } from 'vue'

defineOptions({ name: 'ChromeStar' })
defineProps({
  size: { type: [Number, String], default: 40 },
  spin: { type: Boolean, default: false },
})
const gid = `star-${useId()}`
</script>

<style scoped>
.chrome-star {
  filter: drop-shadow(0 0 10px rgba(185, 205, 255, 0.35));
}

.chrome-star-wrap {
  display: inline-flex;
  line-height: 0;
}

.chrome-star-wrap.spin {
  animation: starSpin 14s linear infinite;
  will-change: transform;
}

:global(:root[data-theme='light']) .chrome-star {
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.35)) brightness(0.7) contrast(1.3);
}

@keyframes starSpin {
  to {
    transform: rotate(360deg);
  }
}
</style>
