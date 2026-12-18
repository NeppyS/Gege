<template>
  <article
    v-tilt="{ max: featured ? 4 : 6 }"
    class="project-card holo-border"
    :class="{ featured }"
  >
    <div class="pc-glare" aria-hidden="true"></div>
    <header class="pc-head">
      <span class="pc-num display" aria-hidden="true">{{ number }}</span>
      <span class="pc-meta mono">{{ project.meta }}</span>
    </header>

    <ProjectPreview
      :title="project.title"
      :steps="project.visual"
      :stack="project.stack"
      :is-public="!!project.href"
      :large="featured"
    />

    <div class="pc-body">
      <h3 class="pc-title">{{ project.title }}</h3>
      <p class="pc-text">{{ project.text }}</p>
      <ul class="pc-stack" aria-label="Technology stack">
        <li v-for="tech in project.stack" :key="tech" class="chip">{{ tech }}</li>
      </ul>
    </div>

    <footer class="pc-foot">
      <button
        type="button"
        class="pc-open mono"
        data-cursor="open"
        data-cursor-label="Case study"
        :aria-label="`Open case study: ${project.title}`"
        @click="$emit('open')"
      >
        <span>Case study</span>
        <span class="pc-plus" aria-hidden="true">+</span>
      </button>
      <div class="pc-links">
        <a
          v-if="project.live"
          class="u-link mono"
          :href="project.live"
          target="_blank"
          rel="noopener noreferrer"
        >Live ↗</a>
        <a
          v-if="project.href"
          class="u-link mono"
          :href="project.href"
          target="_blank"
          rel="noopener noreferrer"
        >GitHub ↗</a>
        <span v-if="!project.href && !project.live" class="pc-private mono">Private · production</span>
      </div>
    </footer>
  </article>
</template>

<script setup>
import ProjectPreview from './ProjectPreview.vue'

defineOptions({ name: 'ProjectCard' })
defineProps({
  project: { type: Object, required: true },
  number: { type: String, required: true },
  featured: { type: Boolean, default: false },
})
defineEmits(['open'])
</script>

<style scoped>
.project-card {
  position: relative;
  display: grid;
  grid-template-rows: auto auto 1fr auto;
  gap: 18px;
  height: 100%;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background:
    linear-gradient(160deg, color-mix(in srgb, var(--bg-3) 70%, transparent), transparent 60%),
    var(--panel);
  padding: clamp(18px, 2vw, 26px);
  transform-style: preserve-3d;
  will-change: transform;
  transition:
    border-color 500ms ease,
    background-color 500ms ease;
}

.project-card:hover {
  border-color: var(--line-2);
}

.pc-glare {
  position: absolute;
  inset: 0;
  z-index: 0;
  background: radial-gradient(
    circle at var(--glare-x, 50%) var(--glare-y, 0%),
    rgba(185, 205, 255, 0.14),
    transparent 45%
  );
  opacity: 0;
  pointer-events: none;
  transition: opacity 500ms ease;
}

.project-card:hover .pc-glare {
  opacity: 1;
}

.pc-head,
.pc-body,
.pc-foot,
.project-card > :deep(.preview) {
  position: relative;
  z-index: 1;
}

.pc-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}

.pc-num {
  font-size: clamp(2.2rem, 3.4vw, 3.2rem);
  color: transparent;
  -webkit-text-stroke: 1px var(--line-strong);
  transition:
    color 600ms ease,
    -webkit-text-stroke-color 600ms ease;
}

.project-card:hover .pc-num {
  -webkit-text-stroke-color: var(--blue-2);
}

.pc-meta {
  color: var(--muted);
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  text-align: right;
  text-transform: uppercase;
}

.pc-body {
  display: grid;
  align-content: start;
  gap: 12px;
}

.pc-title {
  font-family: var(--display-font);
  font-size: clamp(1.15rem, 1.6vw, 1.45rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.15;
}

.pc-text {
  color: var(--muted);
  font-size: 0.93rem;
  line-height: 1.65;
}

.pc-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 4px;
}

.pc-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  border-top: 1px solid var(--line);
  padding-top: 14px;
}

.pc-open {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  border: 0;
  background: none;
  color: var(--ink);
  padding: 8px 0;
  font-size: 0.68rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.pc-plus {
  display: inline-grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border: 1px solid var(--line-strong);
  border-radius: 50%;
  transition:
    transform 500ms var(--ease-out),
    background-color 300ms ease,
    color 300ms ease;
}

.pc-open:hover .pc-plus,
.pc-open:focus-visible .pc-plus {
  background: var(--ink);
  color: var(--bg);
  transform: rotate(90deg);
}

.pc-links {
  display: flex;
  gap: 16px;
  font-size: 0.66rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.pc-private {
  color: var(--faint);
}

.featured .pc-text {
  font-size: 1rem;
}
</style>
