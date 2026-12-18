<template>
  <svg class="wire-globe" :width="size" :height="size" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width="0.6">
      <circle cx="100" cy="100" r="96" />
      <ellipse v-for="n in 6" :key="`m${n}`" class="meridian" cx="100" cy="100" rx="96" ry="96" :style="{ animationDelay: `${-n * 1.33}s` }" />
      <ellipse v-for="lat in latitudes" :key="`l${lat}`" cx="100" :cy="100 + lat" :rx="Math.sqrt(96 * 96 - lat * lat)" :ry="Math.sqrt(96 * 96 - lat * lat) * 0.16" />
    </g>
    <circle cx="100" cy="4" r="2" fill="currentColor" />
  </svg>
</template>

<script setup>
defineOptions({ name: 'WireGlobe' })
defineProps({ size: { type: Number, default: 200 } })
const latitudes = [-72, -48, -24, 0, 24, 48, 72]
</script>

<style scoped>
.wire-globe {
  color: var(--line-strong);
  overflow: visible;
}

.meridian {
  transform-origin: 100px 100px;
  animation: meridian 8s linear infinite;
}

@keyframes meridian {
  0% {
    transform: scaleX(1);
  }
  50% {
    transform: scaleX(-1);
  }
  100% {
    transform: scaleX(1);
  }
}
</style>
