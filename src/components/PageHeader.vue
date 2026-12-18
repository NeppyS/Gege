<template>
  <header class="page-header shell">
    <div class="ph-meta mono" aria-hidden="true">
      <span>{{ index }}</span>
      <span class="ph-path">nephten.sys / {{ path }}</span>
      <HudCrosshair :label="coords" />
    </div>
    <p v-reveal="'blur'" class="label">{{ label }}</p>
    <h1 v-split="{ immediate: true, glitch: true }" class="ph-title display glitch" :data-lines="title">
      {{ title.replaceAll('|', ' ') }}
    </h1>
    <p v-if="kicker" v-reveal="{ type: 'up', delay: 300 }" class="ph-kicker">{{ kicker }}</p>
    <slot />
    <div class="ph-deco" aria-hidden="true">
      <ChromeStar :size="46" spin />
    </div>
  </header>
</template>

<script setup>
import ChromeStar from './decor/ChromeStar.vue'
import HudCrosshair from './decor/Crosshair.vue'

defineOptions({ name: 'PageHeader' })
defineProps({
  index: { type: String, required: true },
  label: { type: String, required: true },
  title: { type: String, required: true },
  path: { type: String, required: true },
  kicker: { type: String, default: '' },
  coords: { type: String, default: '' },
})
</script>

<style scoped>
.page-header {
  position: relative;
  display: grid;
  gap: 22px;
  padding-top: clamp(130px, 18vh, 190px);
  padding-bottom: clamp(48px, 7vw, 96px);
}

.ph-meta {
  display: flex;
  align-items: center;
  gap: 18px;
  margin-bottom: clamp(12px, 3vw, 36px);
  border-bottom: 1px solid var(--line);
  padding-bottom: 14px;
  color: var(--faint);
  font-size: 0.62rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.ph-meta > span:first-child {
  color: var(--blue-text);
}

.ph-path {
  flex: 1;
}

.ph-title {
  max-width: 14ch;
  font-size: clamp(2.6rem, 8.6vw, 8.4rem);
}

.ph-kicker {
  max-width: 60ch;
  color: var(--muted);
  font-size: clamp(1rem, 1.4vw, 1.2rem);
  line-height: 1.7;
}

.ph-deco {
  position: absolute;
  top: clamp(180px, 24vh, 240px);
  right: var(--gutter);
  animation: floaty 6s ease-in-out infinite;
}

@media (max-width: 640px) {
  .ph-meta :deep(.crosshair) {
    display: none;
  }

  .ph-deco {
    display: none;
  }
}
</style>
