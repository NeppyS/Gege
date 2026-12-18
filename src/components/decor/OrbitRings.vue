<template>
  <svg class="orbit-rings" viewBox="0 0 400 400" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient :id="gid" x1="0" x2="1">
        <stop offset="0" stop-color="var(--blue-2)" stop-opacity="0" />
        <stop offset="0.5" stop-color="var(--ice)" stop-opacity="0.9" />
        <stop offset="1" stop-color="var(--blue-2)" stop-opacity="0" />
      </linearGradient>
    </defs>
    <g class="ring r1">
      <ellipse cx="200" cy="200" rx="196" ry="70" :stroke="`url(#${gid})`" />
      <circle cx="396" cy="200" r="3.5" class="sat" />
    </g>
    <g class="ring r2">
      <ellipse cx="200" cy="200" rx="170" ry="170" stroke-dasharray="2 8" />
      <circle cx="200" cy="30" r="2.5" class="sat" />
    </g>
    <g class="ring r3">
      <ellipse cx="200" cy="200" rx="188" ry="54" :stroke="`url(#${gid})`" />
      <circle cx="12" cy="200" r="2.5" class="sat" />
    </g>
  </svg>
</template>

<script setup>
import { useId } from 'vue'
defineOptions({ name: 'OrbitRings' })
const gid = `orbit-${useId()}`
</script>

<style scoped>
.orbit-rings {
  overflow: visible;
}

.ring {
  fill: none;
  stroke: var(--line-2);
  stroke-width: 1;
  transform-origin: 200px 200px;
}

.sat {
  fill: var(--ice);
  stroke: none;
  filter: drop-shadow(0 0 6px var(--blue-2));
}

.r1 {
  transform: rotate(-18deg);
  animation: orbitA 16s linear infinite;
}

.r2 {
  animation: spin 40s linear infinite;
}

.r3 {
  transform: rotate(28deg);
  animation: orbitB 22s linear infinite reverse;
}

@keyframes orbitA {
  from {
    transform: rotate(-18deg) rotateZ(0deg);
  }
  to {
    transform: rotate(342deg);
  }
}

@keyframes orbitB {
  from {
    transform: rotate(28deg);
  }
  to {
    transform: rotate(388deg);
  }
}
</style>
