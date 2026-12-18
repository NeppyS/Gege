<template>
  <span class="chrome-sphere" :style="{ width: `${size}px`, height: `${size}px` }" aria-hidden="true"></span>
</template>

<script setup>
defineOptions({ name: 'ChromeSphere' })
defineProps({ size: { type: Number, default: 60 } })
</script>

<style scoped>
.chrome-sphere {
  display: block;
  border-radius: 50%;
  background:
    radial-gradient(circle at 32% 28%, #ffffff 0%, rgba(255, 255, 255, 0.9) 6%, transparent 22%),
    radial-gradient(circle at 70% 78%, rgba(143, 166, 255, 0.55) 0%, transparent 38%),
    radial-gradient(circle at 50% 50%, #c9ced8 0%, #7b8291 45%, #2a2e37 78%, #0d0f13 100%);
  box-shadow:
    inset -6px -10px 18px rgba(0, 0, 0, 0.55),
    inset 4px 6px 12px rgba(255, 255, 255, 0.25),
    0 18px 40px -10px rgba(0, 0, 0, 0.7);
}
</style>
