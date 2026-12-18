<template>
  <ol class="timeline">
    <li v-for="job in experience" :key="job.company" class="tl-item">
      <div v-reveal="'wipe'" class="tl-rail" aria-hidden="true">
        <span class="tl-node"><span class="status-dot"></span></span>
      </div>
      <article v-reveal="{ type: 'up', delay: 120 }" class="tl-card panel hud-corners">
        <span class="corner tl"></span><span class="corner tr"></span>
        <span class="corner bl"></span><span class="corner br"></span>
        <header class="tl-head">
          <div>
            <p class="mono tl-period"><span class="tl-live">● {{ job.period }}</span> · {{ job.location }}</p>
            <h3 class="tl-company display">{{ job.company }}</h3>
            <p class="tl-role">{{ job.role }}</p>
          </div>
          <ul class="tl-stack" aria-label="Main stack">
            <li v-for="tech in job.stack" :key="tech" class="chip">{{ tech }}</li>
          </ul>
        </header>
        <p class="tl-summary">{{ job.summary }}</p>
        <ul class="tl-duties">
          <li v-for="(duty, index) in job.duties" :key="duty">
            <span class="mono">{{ String(index + 1).padStart(2, '0') }}</span>
            <p>{{ duty }}</p>
          </li>
        </ul>
      </article>
    </li>
  </ol>
</template>

<script setup>
import { experience } from '../data/portfolio'

defineOptions({ name: 'ExperienceTimeline' })
</script>

<style scoped>
.timeline {
  display: grid;
  gap: 24px;
}

.tl-item {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr);
  gap: clamp(12px, 3vw, 32px);
}

.tl-rail {
  position: relative;
  display: flex;
  justify-content: center;
}

.tl-rail::before {
  position: absolute;
  top: 0;
  bottom: 0;
  width: 1px;
  background: linear-gradient(180deg, var(--blue-2), var(--line) 40%, transparent);
  content: '';
}

.tl-node {
  position: relative;
  display: grid;
  width: 28px;
  height: 28px;
  margin-top: 30px;
  place-items: center;
  border: 1px solid var(--line-strong);
  border-radius: 50%;
  background: var(--bg);
}

.tl-card {
  display: grid;
  gap: 24px;
  padding: clamp(22px, 3.4vw, 44px);
}

.tl-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
}

.tl-period {
  color: var(--muted);
  font-size: 0.66rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.tl-live {
  color: #4ade80;
}

:root[data-theme='light'] .tl-live {
  color: #15803d;
}

.tl-company {
  margin-top: 12px;
  font-size: clamp(1.8rem, 4vw, 3.2rem);
}

.tl-role {
  margin-top: 8px;
  color: var(--blue-text);
  font-weight: 600;
}

.tl-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  max-width: 340px;
}

.tl-summary {
  max-width: 70ch;
  color: var(--ink-2);
  font-size: 1.02rem;
  line-height: 1.75;
}

.tl-duties {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--line);
}

.tl-duties li {
  display: grid;
  gap: 8px;
  background: var(--panel-solid);
  padding: 18px;
  transition: background-color 400ms ease;
}

.tl-duties li:hover {
  background: var(--bg-3);
}

.tl-duties span {
  color: var(--blue-text);
  font-size: 0.6rem;
}

.tl-duties p {
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.6;
}
</style>
