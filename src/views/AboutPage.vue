<template>
  <div class="about-page">
    <PageHeader
      index="04"
      label="About"
      path="about"
      title="Builder.|Fixer.|Support partner."
      :kicker="`${profile.role} based in ${profile.location}.`"
      coords="10.67N 122.95E"
    />

    <!-- Bio -->
    <section class="shell bio" aria-labelledby="bio-title">
      <h2 id="bio-title" class="sr-only">Biography</h2>
      <div class="bio-visual">
        <figure v-reveal="'clip'" v-parallax="0.06" class="bio-photo hud-corners">
          <span class="corner tl"></span><span class="corner br"></span>
          <img :src="cityPhoto" alt="Nephten standing in front of a tall city building" width="820" height="820" loading="lazy" decoding="async" />
          <figcaption class="mono">systems scale · {{ profile.location }}</figcaption>
        </figure>
        <div class="bio-sphere" aria-hidden="true"><ChromeSphere :size="84" /></div>
      </div>
      <div class="bio-copy">
        <p
          v-for="(paragraph, index) in aboutParagraphs"
          :key="index"
          v-reveal="{ type: 'up', delay: index * 60 }"
          :class="{ lead: index === 0 }"
        >
          {{ paragraph }}
        </p>
      </div>
    </section>

    <!-- Strengths -->
    <section class="section shell" aria-labelledby="strengths-heading">
      <SectionHeading index="// A" label="Working strengths" title="How I|show up" />
      <h2 id="strengths-heading" class="sr-only">Working strengths</h2>
      <ul v-reveal="{ type: 'scale', stagger: 80 }" class="strengths">
        <li v-for="(item, index) in aboutHighlights" :key="item.title" data-reveal-item>
          <article v-tilt="{ max: 5 }" class="strength holo-border">
            <span class="mono strength-index">{{ String(index + 1).padStart(2, '0') }}</span>
            <h3>{{ item.title }}</h3>
            <p>{{ item.text }}</p>
          </article>
        </li>
      </ul>
    </section>

    <!-- Skills -->
    <section class="section shell" aria-labelledby="skills-heading">
      <SectionHeading
        index="// B"
        label="Technical skills"
        title="The|toolkit"
        kicker="Grouped the way I actually use them — from interface to database to the support desk."
      />
      <h2 id="skills-heading" class="sr-only">Technical skills</h2>
      <div class="skills">
        <article
          v-for="(group, index) in skillGroups"
          :key="group.title"
          v-reveal="{ type: 'left', delay: index * 70 }"
          class="skill-row"
        >
          <header>
            <span class="mono">{{ String(index + 1).padStart(2, '0') }}</span>
            <h3 class="display">{{ group.title }}</h3>
            <small class="mono">{{ group.items.length }} items</small>
          </header>
          <ul>
            <li v-for="item in group.items" :key="item" class="chip">{{ item }}</li>
          </ul>
        </article>
      </div>
    </section>

    <!-- Focus -->
    <section class="section shell" aria-labelledby="focus-heading">
      <SectionHeading index="// C" label="Focus areas" title="Where I|focus" />
      <h2 id="focus-heading" class="sr-only">Focus areas</h2>
      <ul v-reveal="{ type: 'up', stagger: 90 }" class="focus">
        <li v-for="(area, index) in focusAreas" :key="area.title" data-reveal-item class="focus-item">
          <span class="focus-num display" aria-hidden="true">{{ String(index + 1).padStart(2, '0') }}</span>
          <h3>{{ area.title }}</h3>
          <p>{{ area.text }}</p>
        </li>
      </ul>
    </section>

    <!-- Experience -->
    <section class="section shell" aria-labelledby="exp-heading">
      <SectionHeading index="// D" label="Professional experience" title="Current|role" />
      <h2 id="exp-heading" class="sr-only">Professional experience</h2>
      <ExperienceTimeline />
      <div v-reveal="'up'" class="about-cta">
        <a v-magnetic="0.3" class="btn btn--primary" href="/contact">
          <span class="btn-inner" data-magnetic-inner>Get in touch <span class="btn-arrow" aria-hidden="true">↗</span></span>
        </a>
        <a class="u-link mono" href="/photography">Photography →</a>
      </div>
    </section>
  </div>
</template>

<script setup>
import PageHeader from '../components/PageHeader.vue'
import SectionHeading from '../components/SectionHeading.vue'
import ExperienceTimeline from '../components/ExperienceTimeline.vue'
import ChromeSphere from '../components/decor/ChromeSphere.vue'
import cityPhoto from '../assets/optimized/photo-city.webp'
import { aboutHighlights, aboutParagraphs, focusAreas, profile, skillGroups } from '../data/portfolio'

defineOptions({ name: 'AboutPage' })
</script>

<style scoped>
.bio {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: clamp(32px, 6vw, 100px);
  align-items: start;
}

.bio-visual {
  position: sticky;
  top: 110px;
}

.bio-photo {
  position: relative;
  border: 1px solid var(--line-2);
  border-radius: 22px;
  padding: 8px;
  background: var(--panel);
}

.bio-photo img {
  width: 100%;
  aspect-ratio: 4 / 5;
  border-radius: 16px;
  object-fit: cover;
  filter: grayscale(0.25) contrast(1.05);
}

.bio-photo figcaption {
  position: absolute;
  left: 22px;
  bottom: 22px;
  border-radius: 999px;
  background: rgba(5, 6, 8, 0.65);
  color: #eef0f4;
  padding: 7px 12px;
  font-size: 0.6rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  backdrop-filter: blur(6px);
}

.bio-sphere {
  position: absolute;
  top: -28px;
  right: -20px;
  animation: floaty 7s ease-in-out infinite;
}

.bio-copy {
  display: grid;
  gap: 24px;
}

.bio-copy p {
  color: var(--muted);
  font-size: 1.05rem;
  line-height: 1.85;
}

.bio-copy p.lead {
  color: var(--ink);
  font-family: var(--display-font);
  font-size: clamp(1.25rem, 2.1vw, 1.75rem);
  font-weight: 400;
  letter-spacing: -0.015em;
  line-height: 1.4;
}

/* Strengths */
.strengths {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.strength {
  position: relative;
  display: grid;
  align-content: start;
  gap: 14px;
  height: 100%;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--panel);
  padding: 24px;
}

.strength-index {
  color: var(--blue-text);
  font-size: 0.62rem;
}

.strength h3 {
  font-family: var(--display-font);
  font-size: 1.05rem;
  font-weight: 600;
  line-height: 1.25;
}

.strength p {
  color: var(--muted);
  font-size: 0.92rem;
  line-height: 1.65;
}

/* Skills */
.skills {
  border-top: 1px solid var(--line);
}

.skill-row {
  display: grid;
  grid-template-columns: minmax(220px, 0.42fr) minmax(0, 1fr);
  gap: 24px;
  align-items: center;
  border-bottom: 1px solid var(--line);
  padding: clamp(20px, 3vw, 34px) 0;
}

.skill-row header {
  display: grid;
  grid-template-columns: auto 1fr;
  gap: 4px 16px;
  align-items: baseline;
}

.skill-row header span {
  color: var(--blue-text);
  font-size: 0.62rem;
}

.skill-row h3 {
  font-size: clamp(1.2rem, 2.2vw, 1.8rem);
  transition: transform 500ms var(--ease-out);
}

.skill-row:hover h3 {
  transform: translateX(10px);
}

.skill-row header small {
  grid-column: 2;
  color: var(--faint);
  font-size: 0.6rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.skill-row ul {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.skill-row .chip {
  font-size: 0.7rem;
  padding: 8px 13px;
}

/* Focus */
.focus {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  background: var(--line);
}

.focus-item {
  display: grid;
  align-content: start;
  gap: 12px;
  background: var(--panel-solid);
  padding: clamp(22px, 2.6vw, 34px);
  transition: background-color 400ms ease;
}

.focus-item:hover {
  background: var(--bg-3);
}

.focus-num {
  color: transparent;
  font-size: 2.6rem;
  -webkit-text-stroke: 1px var(--line-strong);
}

.focus-item h3 {
  font-family: var(--display-font);
  font-size: 1rem;
  font-weight: 600;
}

.focus-item p {
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.6;
}

.about-cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 24px;
  margin-top: 48px;
}

@media (max-width: 1100px) {
  .strengths,
  .focus {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 820px) {
  .bio {
    grid-template-columns: 1fr;
  }

  .bio-visual {
    position: relative;
    top: 0;
    width: min(100%, 420px);
  }

  .skill-row {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 520px) {
  .strengths,
  .focus {
    grid-template-columns: 1fr;
  }

  .bio-sphere {
    right: 0;
  }
}
</style>
