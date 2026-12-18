<template>
  <dialog
    ref="dialogRef"
    class="case-dialog"
    :aria-labelledby="project ? 'case-title' : undefined"
    @close="$emit('close')"
    @click="onBackdrop"
  >
    <div v-if="project" class="cd-shell" data-lenis-prevent>
      <header class="cd-top mono">
        <span>Case file {{ number }} / {{ String(total).padStart(2, '0') }}</span>
        <div class="cd-nav">
          <button type="button" class="cd-btn" aria-label="Previous project" @click="$emit('step', -1)">←</button>
          <button type="button" class="cd-btn" aria-label="Next project" @click="$emit('step', 1)">→</button>
          <button type="button" class="cd-btn cd-close" aria-label="Close case study" @click="close">✕</button>
        </div>
      </header>

      <Transition name="case" mode="out-in">
        <article :key="project.title" class="cd-body">
          <div class="cd-hero">
            <span class="cd-num display" aria-hidden="true">{{ number }}</span>
            <div>
              <p class="label">{{ project.meta }}</p>
              <h2 id="case-title" class="cd-title display">{{ project.title }}</h2>
            </div>
          </div>

          <ProjectPreview
            :title="project.title"
            :steps="project.visual"
            :stack="project.stack"
            :is-public="!!project.href"
            large
          />

          <div class="cd-cols">
            <section>
              <h3 class="mono cd-h">Overview</h3>
              <p>{{ project.text }}</p>
            </section>
            <section>
              <h3 class="mono cd-h">Role &amp; outcome</h3>
              <p>{{ project.outcome }}</p>
            </section>
          </div>

          <section>
            <h3 class="mono cd-h">Flow</h3>
            <ol class="cd-flow">
              <li v-for="(step, index) in project.visual" :key="step">
                <span class="mono">0{{ index + 1 }}</span>{{ step }}
              </li>
            </ol>
          </section>

          <section>
            <h3 class="mono cd-h">Stack</h3>
            <ul class="cd-stack">
              <li v-for="tech in project.stack" :key="tech" class="chip">{{ tech }}</li>
            </ul>
          </section>

          <footer class="cd-links">
            <a v-if="project.live" class="btn btn--primary" :href="project.live" target="_blank" rel="noopener noreferrer">
              <span class="btn-inner">Live site ↗</span>
            </a>
            <a v-if="project.href" class="btn" :href="project.href" target="_blank" rel="noopener noreferrer">
              <span class="btn-inner">GitHub ↗</span>
            </a>
            <p v-if="!project.href && !project.live" class="cd-note mono">
              Production system — code and screens are confidential. The flow above is a public-safe representation.
            </p>
          </footer>
        </article>
      </Transition>
    </div>
  </dialog>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import ProjectPreview from './ProjectPreview.vue'
import { lockScroll } from '../composables/motion'

defineOptions({ name: 'CaseStudyDialog' })
const props = defineProps({
  project: { type: Object, default: null },
  number: { type: String, default: '01' },
  total: { type: Number, default: 1 },
})
const emit = defineEmits(['close', 'step'])

const dialogRef = ref(null)
let returnFocus = null

const close = () => dialogRef.value?.close()

const onBackdrop = (event) => {
  if (event.target === dialogRef.value) close()
}

watch(
  () => props.project,
  (project, previous) => {
    const dialog = dialogRef.value
    if (!dialog) return
    if (project && !previous) {
      returnFocus = document.activeElement
      dialog.showModal()
      lockScroll(true)
    } else if (!project && dialog.open) {
      dialog.close()
    }
    if (!project) {
      lockScroll(false)
      returnFocus?.focus?.()
    }
  },
)

const onKey = (event) => {
  if (!props.project) return
  if (event.key === 'ArrowRight') emit('step', 1)
  if (event.key === 'ArrowLeft') emit('step', -1)
}
onMounted(() => window.addEventListener('keydown', onKey))
onUnmounted(() => {
  window.removeEventListener('keydown', onKey)
  lockScroll(false)
})
</script>

<style scoped>
.case-dialog {
  width: min(100% - 24px, 980px);
  max-height: min(100% - 24px, 920px);
  margin: auto;
  overflow: hidden;
  border: 1px solid var(--line-2);
  border-radius: 24px;
  background: var(--panel-solid);
  color: var(--ink);
  padding: 0;
  box-shadow: 0 40px 120px -20px rgba(0, 0, 0, 0.8);
}

.case-dialog[open] {
  animation: dialogIn 600ms var(--ease-out) both;
}

.case-dialog::backdrop {
  background: rgba(3, 4, 6, 0.72);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  animation: fadeIn 400ms ease both;
}

.cd-shell {
  max-height: min(100vh - 24px, 920px);
  overflow-y: auto;
  overscroll-behavior: contain;
}

.cd-top {
  position: sticky;
  top: 0;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--panel-solid) 88%, transparent);
  padding: 14px clamp(18px, 3vw, 32px);
  color: var(--muted);
  font-size: 0.66rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  backdrop-filter: blur(10px);
}

.cd-nav {
  display: flex;
  gap: 6px;
}

.cd-btn {
  display: grid;
  width: 38px;
  height: 38px;
  place-items: center;
  border: 1px solid var(--line-2);
  border-radius: 50%;
  background: transparent;
  color: var(--ink);
  transition:
    background-color 300ms ease,
    color 300ms ease;
}

.cd-btn:hover,
.cd-btn:focus-visible {
  background: var(--ink);
  color: var(--bg);
}

.cd-body {
  display: grid;
  gap: clamp(24px, 3vw, 36px);
  padding: clamp(22px, 4vw, 44px);
}

.cd-hero {
  display: flex;
  align-items: flex-end;
  gap: clamp(16px, 3vw, 32px);
}

.cd-num {
  font-size: clamp(3rem, 9vw, 6.5rem);
  color: transparent;
  -webkit-text-stroke: 1px var(--blue-2);
  line-height: 0.8;
}

.cd-title {
  margin-top: 10px;
  font-size: clamp(1.6rem, 4vw, 3rem);
  line-height: 0.98;
}

.cd-cols {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: clamp(20px, 3vw, 40px);
}

.cd-h {
  margin-bottom: 10px;
  color: var(--blue-text);
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.cd-body p {
  color: var(--ink-2);
  line-height: 1.75;
}

.cd-flow {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 10px;
  counter-reset: flow;
}

.cd-flow li {
  display: grid;
  gap: 6px;
  border: 1px solid var(--line-2);
  border-radius: 12px;
  padding: 14px;
  font-weight: 600;
}

.cd-flow span {
  color: var(--faint);
  font-size: 0.6rem;
}

.cd-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.cd-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
  border-top: 1px solid var(--line);
  padding-top: 24px;
}

.cd-note {
  color: var(--muted);
  font-size: 0.68rem;
  line-height: 1.6;
  letter-spacing: 0.04em;
}

.case-enter-active,
.case-leave-active {
  transition:
    opacity 300ms ease,
    transform 450ms var(--ease-out),
    filter 300ms ease;
}

.case-enter-from {
  opacity: 0;
  transform: translateX(30px);
  filter: blur(6px);
}

.case-leave-to {
  opacity: 0;
  transform: translateX(-30px);
  filter: blur(6px);
}

@keyframes dialogIn {
  from {
    opacity: 0;
    transform: translateY(40px) scale(0.97);
  }
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
}

@media (max-width: 640px) {
  .cd-cols,
  .cd-flow {
    grid-template-columns: 1fr;
  }

  .cd-hero {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
