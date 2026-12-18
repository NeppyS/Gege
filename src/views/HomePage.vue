<template>
  <div class="home">
    <HeroSection />

    <MarqueeBand :words="marqueeWords" :duration="48" />

    <!-- 01 · Capability modules -->
    <section id="modules" class="section shell" aria-labelledby="modules-title">
      <div class="modules-head">
        <SectionHeading
          index="// 01"
          label="System modules"
          title="What I|keep running"
          kicker="ERP, document management, and point-of-sale work — built, maintained, and supported across the full stack, from the interface down to the records underneath."
        />
        <div class="modules-deco" aria-hidden="true">
          <WireGlobe :size="220" />
          <HudCrosshair label="MOD.08" />
        </div>
      </div>
      <h2 id="modules-title" class="sr-only">Capabilities</h2>

      <ul v-reveal="{ type: 'tilt', stagger: 70 }" class="modules-grid">
        <li v-for="(cap, index) in capabilities" :key="cap.code" data-reveal-item>
          <article v-tilt="{ max: 7 }" class="module holo-border">
            <div class="module-glare" aria-hidden="true"></div>
            <header>
              <span class="mono module-index">{{ String(index + 1).padStart(2, '0') }}</span>
              <span class="module-led" aria-hidden="true"></span>
            </header>
            <p class="module-code display chrome-text" aria-hidden="true">{{ cap.code }}</p>
            <h3>{{ cap.title }}</h3>
            <p class="module-text">{{ cap.text }}</p>
          </article>
        </li>
      </ul>
    </section>

    <!-- 02 · Selected work -->
    <section class="section work-section" aria-labelledby="work-heading">
      <div class="shell">
        <div class="split-head">
          <SectionHeading index="// 02" label="Selected work" title="Systems|in production" />
          <a v-magnetic="0.25" v-reveal="'fade'" class="btn" href="/work">
            <span class="btn-inner" data-magnetic-inner>All {{ systems.length }} projects <span class="btn-arrow" aria-hidden="true">↗</span></span>
          </a>
        </div>
        <h2 id="work-heading" class="sr-only">Selected work</h2>

        <div v-reveal="{ type: 'up', stagger: 110 }" class="bento">
          <div
            v-for="(project, index) in featured"
            :key="project.title"
            data-reveal-item
            :class="`bento-${index}`"
          >
            <ProjectCard
              :project="project"
              :number="String(index + 1).padStart(2, '0')"
              :featured="index === 0"
              @open="openCase(index)"
            />
          </div>
        </div>
      </div>
      <CaseStudyDialog
        :project="activeCase"
        :number="String(caseIndex + 1).padStart(2, '0')"
        :total="featured.length"
        @close="caseIndex = -1"
        @step="stepCase"
      />
    </section>

    <!-- 03 · Graph -->
    <section class="section shell graph-section" aria-labelledby="graph-heading">
      <div class="split-head">
        <SectionHeading
          index="// 03"
          label="System intelligence"
          title="The stack,|mapped"
          kicker="Every skill, tool, project, and workflow step — connected. Hover to trace a link, click a node to inspect it."
        />
        <a v-magnetic="0.25" v-reveal="'fade'" class="btn" href="/graph">
          <span class="btn-inner" data-magnetic-inner>Full-screen graph <span class="btn-arrow" aria-hidden="true">↗</span></span>
        </a>
      </div>
      <h2 id="graph-heading" class="sr-only">Knowledge graph</h2>
      <div v-reveal="{ type: 'scale' }">
        <SystemsGraph />
      </div>
    </section>

    <!-- 04 · Process -->
    <section class="section shell process" aria-labelledby="process-heading">
      <div class="process-sticky">
        <SectionHeading
          index="// 04"
          label="Process"
          title="From report|to resolved"
          kicker="How I turn reported issues into stable workflows."
        />
        <a v-reveal="{ type: 'fade', delay: 200 }" class="u-link mono" href="/writing">Read the field notes →</a>
        <div class="process-star" aria-hidden="true"><ChromeStar :size="70" spin /></div>
      </div>
      <h2 id="process-heading" class="sr-only">Process</h2>
      <ol class="process-steps">
        <li
          v-for="(step, index) in workflowSteps"
          :key="step.title"
          v-reveal="{ type: index % 2 ? 'right' : 'left', delay: 80 }"
          class="process-step panel hud-corners"
        >
          <span class="corner tl"></span><span class="corner br"></span>
          <span class="process-num display" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
          <div>
            <h3>{{ step.title }}</h3>
            <p>{{ step.text }}</p>
          </div>
        </li>
      </ol>
    </section>

    <!-- 05 · Experience -->
    <section class="section shell" aria-labelledby="exp-heading">
      <SectionHeading index="// 05" label="Experience" title="Where the|work happens" />
      <h2 id="exp-heading" class="sr-only">Experience</h2>
      <ExperienceTimeline />
    </section>

    <!-- 06 · Contact CTA -->
    <section class="section cta" aria-labelledby="cta-title">
      <div class="cta-bg" aria-hidden="true">
        <div class="cta-orbits"><OrbitRings /></div>
      </div>
      <div class="shell cta-inner">
        <p v-reveal="'blur'" class="label label--plain"><span class="status-dot"></span>{{ profile.availability }}</p>
        <h2
          id="cta-title"
          v-split="{ glitch: true }"
          class="cta-title display glitch"
          data-lines="Let’s build|something|dependable."
          data-line1="holo-text"
        >
          Let’s build something dependable.
        </h2>
        <div v-reveal="{ type: 'up', stagger: 90, delay: 300 }" class="cta-actions">
          <a v-magnetic="0.35" data-reveal-item class="btn btn--primary" href="/contact">
            <span class="btn-inner" data-magnetic-inner>Start a conversation <span class="btn-arrow" aria-hidden="true">↗</span></span>
          </a>
          <a v-magnetic="0.25" data-reveal-item class="btn" :href="`mailto:${profile.email}`">
            <span class="btn-inner" data-magnetic-inner>{{ profile.email }}</span>
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import HeroSection from '../components/HeroSection.vue'
import MarqueeBand from '../components/MarqueeBand.vue'
import SectionHeading from '../components/SectionHeading.vue'
import ProjectCard from '../components/ProjectCard.vue'
import CaseStudyDialog from '../components/CaseStudyDialog.vue'
import SystemsGraph from '../components/SystemsGraph.vue'
import ExperienceTimeline from '../components/ExperienceTimeline.vue'
import WireGlobe from '../components/decor/WireGlobe.vue'
import ChromeStar from '../components/decor/ChromeStar.vue'
import OrbitRings from '../components/decor/OrbitRings.vue'
import HudCrosshair from '../components/decor/Crosshair.vue'
import { capabilities, marqueeWords, profile, systems, workflowSteps } from '../data/portfolio'

defineOptions({ name: 'HomePage' })

const featured = systems.slice(0, 4)
const caseIndex = ref(-1)
const activeCase = computed(() => featured[caseIndex.value] || null)
const openCase = (index) => (caseIndex.value = index)
const stepCase = (dir) => {
  caseIndex.value = (caseIndex.value + dir + featured.length) % featured.length
}
</script>

<style scoped>
/* ---------- Modules ---------- */
.modules-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: start;
  gap: 32px;
}

.modules-deco {
  display: grid;
  justify-items: end;
  gap: 16px;
  opacity: 0.7;
}

.modules-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.module {
  position: relative;
  display: grid;
  align-content: start;
  gap: 12px;
  height: 100%;
  min-height: 260px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--panel);
  padding: 22px;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transform-style: preserve-3d;
  transition: border-color 400ms ease;
}

.module-glare {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle at var(--glare-x, 50%) var(--glare-y, 0%), rgba(185, 205, 255, 0.16), transparent 50%);
  opacity: 0;
  pointer-events: none;
  transition: opacity 400ms ease;
}

.module:hover .module-glare {
  opacity: 1;
}

.module header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.module-index {
  color: var(--faint);
  font-size: 0.62rem;
}

.module-led {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--line-strong);
  transition:
    background-color 300ms ease,
    box-shadow 300ms ease;
}

.module:hover .module-led {
  background: var(--blue-2);
  box-shadow: 0 0 10px var(--blue-2);
}

.module-code {
  margin-top: 18px;
  font-size: clamp(2.4rem, 4vw, 3.6rem);
  transform: translateZ(30px);
}

.module h3 {
  font-family: var(--display-font);
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: 0.01em;
}

.module-text {
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.6;
}

/* ---------- Shared split header ---------- */
.split-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0 32px;
  margin-bottom: clamp(36px, 5vw, 64px);
}

.split-head :deep(.section-heading) {
  margin-bottom: 0;
}

/* ---------- Bento ---------- */
.bento {
  display: grid;
  grid-template-columns: repeat(12, minmax(0, 1fr));
  grid-auto-rows: minmax(0, auto);
  gap: 14px;
}

.bento-0 {
  grid-column: span 7;
  grid-row: span 2;
}

.bento-0 :deep(.project-card) {
  grid-template-rows: auto 1fr auto auto;
}

.bento-0 :deep(.preview) {
  min-height: 300px;
}

.bento-1 {
  grid-column: span 5;
}

.bento-2 {
  grid-column: span 5;
}

.bento-3 {
  grid-column: span 12;
}

.bento-3 :deep(.project-card) {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  grid-template-rows: auto 1fr auto;
  column-gap: 32px;
}

.bento-3 :deep(.pc-head) {
  grid-column: 1 / -1;
}

.bento-3 :deep(.preview) {
  grid-row: 2 / 4;
  grid-column: 2;
}

.bento-3 :deep(.pc-body),
.bento-3 :deep(.pc-foot) {
  grid-column: 1;
}

/* ---------- Process ---------- */
.process {
  display: grid;
  grid-template-columns: minmax(0, 0.9fr) minmax(0, 1.1fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: start;
}

.process-sticky {
  position: sticky;
  top: 120px;
  display: grid;
  gap: 8px;
}

.process-star {
  margin-top: 40px;
}

.process-steps {
  display: grid;
  gap: 16px;
}

.process-step {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 24px;
  padding: clamp(22px, 3vw, 34px);
  transition:
    border-color 400ms ease,
    transform 600ms var(--ease-out);
}

.process-step:hover {
  border-color: var(--line-2);
  transform: translateX(-6px);
}

.process-num {
  font-size: clamp(2rem, 3.6vw, 3rem);
  color: transparent;
  -webkit-text-stroke: 1px var(--blue-2);
}

.process-step h3 {
  font-family: var(--display-font);
  font-size: 1.15rem;
  font-weight: 600;
  letter-spacing: -0.01em;
}

.process-step p {
  margin-top: 10px;
  color: var(--muted);
  line-height: 1.7;
}

/* ---------- CTA ---------- */
.cta {
  position: relative;
  overflow: hidden;
  text-align: center;
}

.cta-bg {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  pointer-events: none;
}

.cta-orbits {
  width: min(120vw, 1100px);
  opacity: 0.8;
  transform: rotateX(70deg);
}

.cta-inner {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 28px;
}

.cta-title {
  font-size: clamp(2.4rem, 8.4vw, 8rem);
}

.cta-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
}

/* ---------- Responsive ---------- */
@media (max-width: 1100px) {
  .modules-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .bento-0,
  .bento-1,
  .bento-2 {
    grid-column: span 6;
    grid-row: auto;
  }

  .bento-0 {
    grid-column: span 12;
  }

  .bento-0 :deep(.preview) {
    min-height: 220px;
  }
}

@media (max-width: 820px) {
  .modules-head {
    grid-template-columns: 1fr;
  }

  .modules-deco {
    display: none;
  }

  .bento > div {
    grid-column: span 12;
  }

  .bento-3 :deep(.project-card) {
    grid-template-columns: 1fr;
  }

  .bento-3 :deep(.preview),
  .bento-3 :deep(.pc-body),
  .bento-3 :deep(.pc-foot) {
    grid-column: 1;
    grid-row: auto;
  }

  .process {
    grid-template-columns: 1fr;
  }

  .process-sticky {
    position: static;
  }

  .process-star {
    display: none;
  }
}

@media (max-width: 520px) {
  .modules-grid {
    grid-template-columns: 1fr;
  }

  .module {
    min-height: 0;
  }

  .process-step {
    grid-template-columns: 1fr;
    gap: 10px;
  }
}
</style>
