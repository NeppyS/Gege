<template>
  <span class="crosshair" aria-hidden="true">
    <svg width="28" height="28" viewBox="0 0 28 28">
      <path d="M14 0v10M14 18v10M0 14h10M18 14h10" />
      <circle cx="14" cy="14" r="5" />
    </svg>
    <small v-if="label" class="mono">{{ label }}</small>
  </span>
</template>

<script setup>
defineOptions({ name: 'HudCrosshair' })
defineProps({ label: { type: String, default: '' } })
</script>

<style scoped>
.crosshair {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--faint);
}

svg {
  fill: none;
  stroke: currentColor;
  stroke-width: 1;
}

small {
  font-size: 0.6rem;
  letter-spacing: 0.08em;
}
</style>
