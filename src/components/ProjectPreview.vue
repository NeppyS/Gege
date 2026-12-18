<template>
  <div class="preview" :class="{ large }" aria-hidden="true">
    <div class="pv-bar mono">
      <span class="pv-dots"><i></i><i></i><i></i></span>
      <span class="pv-path">~/{{ slug }}</span>
      <span class="pv-state">{{ isPublic ? 'public' : 'confidential' }}</span>
    </div>
    <div class="pv-body">
      <svg class="pv-wires" viewBox="0 0 300 100" preserveAspectRatio="none">
        <path class="pv-path-line" d="M30 50 C 90 50, 90 50, 150 50 S 210 50, 270 50" />
        <path class="pv-path-pulse" d="M30 50 C 90 50, 90 50, 150 50 S 210 50, 270 50" />
      </svg>
      <div class="pv-nodes">
        <span v-for="(label, index) in steps" :key="label" class="pv-node" :style="{ '--i': index }">
          <i class="mono">0{{ index + 1 }}</i>
          <b>{{ label }}</b>
        </span>
      </div>
      <div class="pv-stack mono">
        <span v-for="tech in stack.slice(0, large ? 6 : 3)" :key="tech">{{ tech }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

defineOptions({ name: 'ProjectPreview' })
const props = defineProps({
  title: { type: String, required: true },
  steps: { type: Array, default: () => [] },
  stack: { type: Array, default: () => [] },
  isPublic: { type: Boolean, default: false },
  large: { type: Boolean, default: false },
})
const slug = computed(() => props.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))
</script>

<style scoped>
.preview {
  position: relative;
  display: grid;
  grid-template-rows: auto 1fr;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  background:
    radial-gradient(circle at 80% 0%, rgba(61, 107, 255, 0.16), transparent 55%),
    linear-gradient(var(--grid) 1px, transparent 1px) 0 0 / 24px 24px,
    linear-gradient(90deg, var(--grid) 1px, transparent 1px) 0 0 / 24px 24px,
    color-mix(in srgb, var(--bg) 70%, transparent);
  min-height: 150px;
}

.pv-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  border-bottom: 1px solid var(--line);
  padding: 8px 12px;
  color: var(--faint);
  font-size: 0.58rem;
  letter-spacing: 0.06em;
}

.pv-dots {
  display: inline-flex;
  gap: 4px;
}

.pv-dots i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--line-strong);
}

.pv-path {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pv-state {
  margin-left: auto;
  border: 1px solid var(--line-2);
  border-radius: 999px;
  padding: 2px 7px;
  text-transform: uppercase;
}

.pv-body {
  position: relative;
  display: grid;
  align-content: center;
  gap: 16px;
  padding: 18px 14px;
}

.pv-wires {
  position: absolute;
  top: 18px;
  left: 6%;
  right: 6%;
  width: 88%;
  height: calc(100% - 70px);
  overflow: visible;
}

.pv-path-line {
  fill: none;
  stroke: var(--line-2);
  stroke-width: 1;
  stroke-dasharray: 3 5;
  vector-effect: non-scaling-stroke;
}

.pv-path-pulse {
  fill: none;
  stroke: var(--blue-2);
  stroke-width: 1.5;
  stroke-dasharray: 30 400;
  stroke-dashoffset: 430;
  vector-effect: non-scaling-stroke;
  opacity: 0;
  transition: opacity 400ms ease;
}

:global(.project-card:hover) .pv-path-pulse,
.large .pv-path-pulse {
  opacity: 1;
  animation: pulseRun 2.2s linear infinite;
}

.pv-nodes {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
}

.pv-node {
  display: grid;
  justify-items: center;
  gap: 4px;
  min-width: 0;
  border: 1px solid var(--line-2);
  border-radius: 10px;
  background: color-mix(in srgb, var(--bg-2) 85%, transparent);
  padding: 10px 6px;
  text-align: center;
  transition:
    border-color 400ms ease,
    transform 600ms var(--ease-out),
    box-shadow 400ms ease;
  transition-delay: calc(var(--i) * 80ms);
}

:global(.project-card:hover) .pv-node {
  border-color: var(--blue-2);
  box-shadow: 0 0 24px -8px var(--glow);
  transform: translateY(-4px);
}

.pv-node i {
  color: var(--blue-text);
  font-size: 0.55rem;
  font-style: normal;
}

.pv-node b {
  overflow: hidden;
  max-width: 100%;
  font-size: 0.7rem;
  font-weight: 600;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pv-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  color: var(--faint);
  font-size: 0.56rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.pv-stack span::before {
  content: '#';
  color: var(--blue-text);
}

.large {
  min-height: 220px;
}

.large .pv-node b {
  font-size: 0.85rem;
}

@keyframes pulseRun {
  to {
    stroke-dashoffset: 0;
  }
}
</style>
