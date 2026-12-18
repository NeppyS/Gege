<template>
  <div class="writing-page">
    <PageHeader
      index="03"
      label="Writing · field notes"
      path="writing"
      title="Reported issue|to stable workflow"
      kicker="How I turn reported issues into stable workflows — the loop I run on ERP, document-management, and POS support cases."
      coords="LOG.04"
    />

    <div class="shell article-layout">
      <nav class="toc" aria-label="Field notes">
        <p class="mono toc-title">Contents</p>
        <ol>
          <li v-for="(step, index) in workflowSteps" :key="step.title">
            <a
              :href="`#note-${index + 1}`"
              :class="{ active: activeIndex === index }"
              :aria-current="activeIndex === index ? 'true' : undefined"
            >
              <span class="mono">{{ String(index + 1).padStart(2, '0') }}</span>
              {{ step.title }}
            </a>
          </li>
        </ol>
        <div class="toc-progress" aria-hidden="true">
          <span :style="{ transform: `scaleY(${(activeIndex + 1) / workflowSteps.length})` }"></span>
        </div>
      </nav>

      <article class="notes">
        <section
          v-for="(step, index) in workflowSteps"
          :id="`note-${index + 1}`"
          :key="step.title"
          ref="noteRefs"
          class="note"
          :aria-labelledby="`note-title-${index + 1}`"
        >
          <div v-reveal="'wipe'" class="note-rule mono" aria-hidden="true">
            <span>Entry {{ String(index + 1).padStart(2, '0') }}</span>
            <span class="note-line"></span>
            <span>{{ tags[index] }}</span>
          </div>
          <span class="note-num display" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
          <h2 :id="`note-title-${index + 1}`" v-split class="note-title display">{{ step.title }}</h2>
          <p v-reveal="{ type: 'blur', delay: 200 }" class="note-text">{{ step.text }}</p>
        </section>

        <aside v-reveal="'up'" class="note-end panel hud-corners">
          <span class="corner tl"></span><span class="corner br"></span>
          <p class="label">Applied to</p>
          <p class="note-end-text">
            ERP purchasing &amp; inventory flows, project-cost reporting, the company document management system, and KonekTaV POS support.
          </p>
          <a class="u-link mono" href="/work">See the work →</a>
        </aside>
      </article>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import PageHeader from '../components/PageHeader.vue'
import { workflowSteps } from '../data/portfolio'

defineOptions({ name: 'WritingPage' })

const tags = ['Reproduce', 'Fix', 'Validate', 'Improve']
const noteRefs = ref([])
const activeIndex = ref(0)
let io

onMounted(() => {
  io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) activeIndex.value = noteRefs.value.indexOf(entry.target)
      })
    },
    { rootMargin: '-45% 0px -50% 0px' },
  )
  noteRefs.value.forEach((el) => io.observe(el))
})

onUnmounted(() => io?.disconnect())
</script>

<style scoped>
.article-layout {
  display: grid;
  grid-template-columns: 260px minmax(0, 1fr);
  gap: clamp(32px, 6vw, 110px);
  align-items: start;
}

.toc {
  position: sticky;
  top: 120px;
  display: grid;
  grid-template-columns: 1fr 2px;
  gap: 14px 20px;
}

.toc-title {
  grid-column: 1 / -1;
  color: var(--faint);
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.toc ol {
  display: grid;
  gap: 4px;
}

.toc a {
  display: flex;
  gap: 12px;
  border-radius: 8px;
  color: var(--muted);
  padding: 8px 10px;
  font-size: 0.9rem;
  line-height: 1.35;
  transition:
    color 300ms ease,
    background-color 300ms ease;
}

.toc a span {
  color: var(--faint);
  font-size: 0.62rem;
  padding-top: 3px;
}

.toc a:hover,
.toc a.active {
  background: color-mix(in srgb, var(--ink) 6%, transparent);
  color: var(--ink);
}

.toc a.active span {
  color: var(--blue-text);
}

.toc-progress {
  position: relative;
  overflow: hidden;
  border-radius: 2px;
  background: var(--line);
}

.toc-progress span {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, var(--blue-2), var(--ice));
  transform-origin: top;
  transition: transform 600ms var(--ease-out);
}

.notes {
  display: grid;
  gap: clamp(72px, 12vw, 160px);
}

.note {
  position: relative;
  display: grid;
  gap: 20px;
  scroll-margin-top: 120px;
}

.note-rule {
  display: flex;
  align-items: center;
  gap: 14px;
  color: var(--faint);
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.note-rule span:first-child {
  color: var(--blue-text);
}

.note-line {
  flex: 1;
  height: 1px;
  background: var(--line-2);
}

.note-num {
  position: absolute;
  top: 10px;
  right: 0;
  z-index: -1;
  color: transparent;
  font-size: clamp(6rem, 16vw, 14rem);
  -webkit-text-stroke: 1px var(--line);
}

.note-title {
  max-width: 16ch;
  font-size: clamp(2rem, 4.6vw, 4.2rem);
}

.note-text {
  max-width: 56ch;
  color: var(--ink-2);
  font-size: clamp(1.05rem, 1.5vw, 1.3rem);
  line-height: 1.75;
}

.note-end {
  display: grid;
  gap: 14px;
  padding: clamp(24px, 4vw, 40px);
}

.note-end-text {
  max-width: 52ch;
  font-family: var(--display-font);
  font-size: clamp(1.1rem, 1.8vw, 1.5rem);
  line-height: 1.35;
}

@media (max-width: 900px) {
  .article-layout {
    grid-template-columns: 1fr;
  }

  .toc {
    position: static;
    grid-template-columns: 1fr;
  }

  .toc-progress {
    display: none;
  }
}
</style>
