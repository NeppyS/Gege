<template>
  <svg class="wire-globe" :width="size" :height="size" viewBox="0 0 200 200" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" stroke-width="0.6">
      <circle cx="100" cy="100" r="96" />
      <ellipse v-for="rx in meridians" :key="`m${rx}`" cx="100" cy="100" :rx="rx" ry="96" />
      <ellipse v-for="lat in latitudes" :key="`l${lat}`" cx="100" :cy="100 + lat" :rx="Math.sqrt(96 * 96 - lat * lat)" :ry="Math.sqrt(96 * 96 - lat * lat) * 0.16" />
    </g>
    <circle cx="100" cy="4" r="2" fill="currentColor" />
  </svg>
</template>

<script setup>
defineOptions({ name: 'WireGlobe' })
defineProps({ size: { type: Number, default: 200 } })
const latitudes = [-72, -48, -24, 0, 24, 48, 72]
// Static meridians: animating SVG children repaints on the main thread every frame.
const meridians = [16, 40, 64, 86]
</script>

<style scoped>
.wire-globe {
  color: var(--line-strong);
  overflow: visible;
}

</style>
