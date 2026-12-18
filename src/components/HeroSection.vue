<template>
  <section
    ref="heroRef"
    class="hero"
    aria-labelledby="hero-title"
    @pointermove="onPointer"
    @pointerleave="onLeave"
  >
    <!-- Background layers -->
    <div class="hero-bg" aria-hidden="true">
      <div class="hero-glow"></div>
      <div class="hero-floor"><div class="hero-floor-grid"></div></div>
      <div class="hero-lines">
        <span v-for="n in 5" :key="n" :style="{ '--n': n }"></span>
      </div>
    </div>

    <!-- HUD row -->
    <div class="shell hero-hud mono" aria-hidden="true">
      <span>[ SYS.PORTFOLIO // {{ year }} ]</span>
      <span class="hud-mid"><HudCrosshair /> 10.6765° N · 122.9509° E</span>
      <span>BACOLOD CITY · PH</span>
    </div>

    <div class="shell hero-grid">
      <!-- Copy -->
      <div class="hero-copy">
        <p v-reveal="{ type: 'blur', delay: 100 }" class="hero-status">
          <span class="status-dot"></span>
          <span class="mono">Online</span>
          <span class="hero-status-sep" aria-hidden="true"></span>
          <span>{{ profile.role }}</span>
        </p>

        <h1 id="hero-title" class="hero-title" :aria-label="`${profile.name} — ${profile.role}`">
          <span v-split="{ immediate: true, delay: 150, glitch: true }" class="hero-name display chrome-text glitch">Nephten</span>
          <span class="hero-name-row">
            <span v-split="{ immediate: true, delay: 380 }" class="hero-name display outline-text">Ilon</span>
            <span v-reveal="{ type: 'left', delay: 900 }" class="hero-tag mono" aria-hidden="true">
              <i>Fajardo</i>
              <i>Full-stack / IT systems</i>
            </span>
          </span>
        </h1>

        <p v-reveal="{ type: 'up', delay: 650 }" class="hero-headline">
          I build and support the <span class="holo-text">systems</span> businesses rely on.
        </p>
        <p v-reveal="{ type: 'up', delay: 760 }" class="hero-intro">{{ profile.intro }}</p>

        <div v-reveal="{ type: 'up', delay: 880, stagger: 90 }" class="hero-actions">
          <a v-magnetic="0.3" data-reveal-item class="btn btn--primary" href="/work">
            <span class="btn-inner" data-magnetic-inner>View work <span class="btn-arrow" aria-hidden="true">↗</span></span>
          </a>
          <a v-magnetic="0.3" data-reveal-item class="btn" href="/graph">
            <span class="btn-inner" data-magnetic-inner>Open graph</span>
          </a>
          <a data-reveal-item class="u-link mono hero-contact" href="/contact">Get in touch →</a>
        </div>
      </div>

      <!-- Portrait -->
      <div class="hero-visual">
        <div class="hero-orbits" aria-hidden="true"><OrbitRings /></div>
        <div class="hero-globe" aria-hidden="true"><WireGlobe :size="520" /></div>

        <div v-reveal="{ type: 'scale', delay: 300 }" class="portrait-wrap">
          <figure class="portrait holo-border is-active hud-corners" data-cursor="view" data-cursor-label="Hello">
            <span class="corner tl"></span><span class="corner tr"></span>
            <span class="corner bl"></span><span class="corner br"></span>
            <div class="portrait-media">
              <picture>
                <source :srcset="`${portraitSm} 560w, ${portraitLg} 880w`" sizes="(max-width: 900px) 70vw, 420px" type="image/webp" />
                <img
                  :src="portraitJpg"
                  :alt="`Portrait of ${profile.name}`"
                  width="880"
                  height="1320"
                  fetchpriority="high"
                  decoding="async"
                />
              </picture>
              <span class="portrait-tint" aria-hidden="true"></span>
              <span class="portrait-scan" aria-hidden="true"></span>
              <span class="portrait-lines" aria-hidden="true"></span>
            </div>
            <figcaption class="portrait-hud mono" aria-hidden="true">
              <span class="ph-top"><b class="rec"></b> LIVE · NEP-01</span>
              <span class="ph-bottom">
                <span>{{ profile.brandRole }}</span>
                <span>{{ profile.location }}</span>
              </span>
            </figcaption>
          </figure>
        </div>

        <div class="float-obj sphere" aria-hidden="true"><ChromeSphere :size="58" /></div>
        <div class="float-obj star" aria-hidden="true"><ChromeStar :size="54" spin /></div>
        <div class="float-obj star-sm" aria-hidden="true"><ChromeStar :size="22" /></div>
        <div class="float-obj chip-float mono" aria-hidden="true">
          <span class="status-dot"></span> ERP · DMS · POS
        </div>
      </div>
    </div>

    <!-- Module strip + scroll cue -->
    <div class="shell hero-foot">
      <ul v-reveal="{ type: 'up', delay: 1000, stagger: 70 }" class="hero-modules" aria-label="Core work areas">
        <li v-for="(stat, index) in stats" :key="stat.value" data-reveal-item>
          <span class="mono hm-index">0{{ index + 1 }}</span>
          <strong>{{ stat.value }}</strong>
          <small>{{ stat.label }}</small>
        </li>
      </ul>

      <a class="scroll-cue mono" href="#modules" aria-label="Scroll to content">
        <span class="scroll-mouse" aria-hidden="true"><i></i></span>
        <span>Scroll</span>
      </a>
    </div>
  </section>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import ChromeStar from './decor/ChromeStar.vue'
import ChromeSphere from './decor/ChromeSphere.vue'
import OrbitRings from './decor/OrbitRings.vue'
import WireGlobe from './decor/WireGlobe.vue'
import HudCrosshair from './decor/Crosshair.vue'
import portraitLg from '../assets/optimized/portrait-lg.webp'
import portraitSm from '../assets/optimized/portrait-sm.webp'
import portraitJpg from '../assets/3573004f-d764-4371-8e4a-d5d4eca24bba.jpg'
import { profile, stats } from '../data/portfolio'
import { env } from '../composables/motion'

defineOptions({ name: 'HeroSection' })

const heroRef = ref(null)
const year = new Date().getFullYear()

// Pointer-driven parallax: smoothed values written to CSS custom properties.
let tx = 0
let ty = 0
let cx = 0
let cy = 0
let frame = 0
let running = false
let io

const loop = () => {
  cx += (tx - cx) * 0.06
  cy += (ty - cy) * 0.06
  heroRef.value?.style.setProperty('--mx', cx.toFixed(4))
  heroRef.value?.style.setProperty('--my', cy.toFixed(4))
  if (Math.abs(tx - cx) > 0.0005 || Math.abs(ty - cy) > 0.0005) {
    frame = requestAnimationFrame(loop)
  } else {
    running = false
  }
}

const kick = () => {
  if (running || env.reducedMotion) return
  running = true
  frame = requestAnimationFrame(loop)
}

const onPointer = (event) => {
  if (event.pointerType !== 'mouse') return
  const rect = heroRef.value.getBoundingClientRect()
  tx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
  ty = ((event.clientY - rect.top) / rect.height - 0.5) * 2
  kick()
}

const onLeave = () => {
  tx = 0
  ty = 0
  kick()
}

onMounted(() => {
  // Pause the CSS loops entirely when the hero is offscreen.
  io = new IntersectionObserver(([entry]) => {
    heroRef.value?.classList.toggle('is-offscreen', !entry.isIntersecting)
  })
  io.observe(heroRef.value)
})

onUnmounted(() => {
  cancelAnimationFrame(frame)
  io?.disconnect()
})
</script>

<style scoped>
.hero {
  --mx: 0;
  --my: 0;
  position: relative;
  display: grid;
  grid-template-rows: auto 1fr auto;
  min-height: max(100svh, 720px);
  overflow: hidden;
  padding-top: 92px;
  padding-bottom: 28px;
}

.hero.is-offscreen *,
.hero.is-offscreen *::before,
.hero.is-offscreen *::after {
  animation-play-state: paused !important;
}

/* ---------- Background ---------- */
.hero-bg {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}

.hero-glow {
  position: absolute;
  top: 8%;
  right: 6%;
  width: min(62vw, 820px);
  aspect-ratio: 1;
  border-radius: 50%;
  background:
    radial-gradient(circle at 40% 40%, rgba(61, 107, 255, 0.24), transparent 55%),
    radial-gradient(circle at 70% 60%, rgba(199, 183, 255, 0.12), transparent 60%);
  filter: blur(30px);
  transform: translate3d(calc(var(--mx) * 30px), calc(var(--my) * 30px), 0);
}

:root[data-theme='light'] .hero-glow {
  opacity: 0.6;
}

.hero-floor {
  position: absolute;
  left: -20%;
  right: -20%;
  bottom: -2%;
  height: 46%;
  perspective: 420px;
  perspective-origin: 50% 0%;
  mask-image: linear-gradient(180deg, transparent 0%, #000 45%);
  -webkit-mask-image: linear-gradient(180deg, transparent 0%, #000 45%);
}

.hero-floor-grid {
  position: absolute;
  inset: 0 0 -60% 0;
  background-image:
    linear-gradient(var(--grid-strong) 1px, transparent 1px),
    linear-gradient(90deg, var(--grid-strong) 1px, transparent 1px);
  background-size: 70px 70px;
  transform: rotateX(68deg) translate3d(calc(var(--mx) * -40px), 0, 0);
  transform-origin: 50% 0%;
  animation: floorMove 3.2s linear infinite;
}

.hero-lines span {
  position: absolute;
  top: 0;
  bottom: 0;
  left: calc(var(--n) * 16.66%);
  width: 1px;
  background: linear-gradient(180deg, transparent, var(--line), transparent);
}

.hero-lines span::after {
  position: absolute;
  left: -1px;
  width: 3px;
  height: 80px;
  background: linear-gradient(180deg, transparent, var(--blue-2), transparent);
  content: '';
  opacity: 0.55;
  animation: lineTravel 7s linear infinite;
  animation-delay: calc(var(--n) * -1.4s);
}

/* ---------- HUD ---------- */
.hero-hud {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding-top: 18px;
  color: var(--faint);
  font-size: 0.62rem;
}

.hud-mid {
  display: inline-flex;
  align-items: center;
  gap: 10px;
}

/* ---------- Layout ---------- */
.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: clamp(24px, 4vw, 72px);
  align-items: center;
  padding-block: clamp(20px, 4vh, 56px);
}

.hero-copy {
  position: relative;
  z-index: 2;
  min-width: 0;
  container-type: inline-size;
}

.hero-status {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  border: 1px solid var(--line-2);
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg) 55%, transparent);
  padding: 8px 16px 8px 12px;
  color: var(--ink-2);
  font-size: 0.8rem;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.hero-status .mono {
  color: #4ade80;
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

:root[data-theme='light'] .hero-status .mono {
  color: #15803d;
}

.hero-status-sep {
  width: 1px;
  height: 12px;
  background: var(--line-strong);
}

.hero-title {
  margin-top: clamp(18px, 3vh, 32px);
  font-weight: 800;
}

.hero-name {
  display: block;
  /* Sized to the copy column so the 7-letter name always fits. */
  font-size: clamp(2.6rem, 15cqi, 10.4rem);
  line-height: 0.86;
}

.hero-name.outline-text {
  -webkit-text-stroke: 1.5px var(--ink-2);
}

.hero-name-row {
  display: flex;
  align-items: flex-end;
  gap: clamp(14px, 2vw, 28px);
}

.hero-tag {
  display: grid;
  gap: 6px;
  margin-bottom: clamp(6px, 1.2vw, 18px);
  color: var(--muted);
  font-size: clamp(0.56rem, 0.8vw, 0.7rem);
}

.hero-tag i {
  font-style: normal;
}

.hero-tag i:first-child {
  color: var(--blue-text);
}

.hero-headline {
  max-width: 24ch;
  margin-top: clamp(18px, 3vh, 34px);
  font-family: var(--display-font);
  font-size: clamp(1.2rem, 2.1vw, 1.9rem);
  font-weight: 400;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.hero-intro {
  max-width: 54ch;
  margin-top: 16px;
  color: var(--muted);
  font-size: clamp(0.95rem, 1.1vw, 1.05rem);
  line-height: 1.7;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px 18px;
  margin-top: clamp(22px, 3.4vh, 36px);
}

.hero-contact {
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

/* ---------- Visual ---------- */
.hero-visual {
  position: relative;
  display: grid;
  place-items: center;
  min-height: 0;
  perspective: 1200px;
}

.hero-orbits {
  position: absolute;
  inset: -12% -18%;
  display: grid;
  place-items: center;
  pointer-events: none;
  transform: translate3d(calc(var(--mx) * -18px), calc(var(--my) * -18px), 0) rotateX(62deg);
}

.hero-orbits :deep(svg) {
  width: 100%;
  height: auto;
}

.hero-globe {
  position: absolute;
  top: 50%;
  left: 50%;
  opacity: 0.35;
  pointer-events: none;
  transform: translate3d(calc(-50% + var(--mx) * -10px), calc(-50% + var(--my) * -10px), 0);
}

.hero-globe :deep(svg) {
  width: min(48vw, 520px);
  height: auto;
}

.portrait-wrap {
  position: relative;
  z-index: 2;
  width: min(100%, 420px);
  transform-style: preserve-3d;
}

.portrait {
  position: relative;
  border-radius: 28px;
  padding: 10px;
  background: color-mix(in srgb, var(--bg-2) 70%, transparent);
  box-shadow:
    0 0 0 1px var(--line-2),
    0 50px 120px -30px rgba(0, 0, 0, 0.8),
    0 0 80px -20px var(--glow);
  transform: rotateY(calc(var(--mx) * 9deg)) rotateX(calc(var(--my) * -9deg));
  transform-style: preserve-3d;
  transition: box-shadow 500ms ease;
}

.portrait.holo-border::before {
  padding: 1.5px;
}

.portrait > .corner {
  width: 18px;
  height: 18px;
  border-color: var(--ice);
  margin: -8px;
}

.portrait-media {
  position: relative;
  overflow: hidden;
  border-radius: 20px;
  aspect-ratio: 4 / 5;
  background: var(--bg-3);
}

.portrait-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 30%;
  filter: saturate(0.85) contrast(1.06);
  transform: scale(1.08) translate3d(calc(var(--mx) * -10px), calc(var(--my) * -10px), 0);
  transition: filter 600ms ease;
}

.portrait:hover .portrait-media img {
  filter: saturate(1) contrast(1.04);
}

.portrait-tint {
  position: absolute;
  inset: 0;
  background:
    linear-gradient(180deg, transparent 55%, rgba(5, 6, 8, 0.75) 100%),
    linear-gradient(120deg, rgba(61, 107, 255, 0.18), transparent 50%, rgba(199, 183, 255, 0.14));
  mix-blend-mode: normal;
  transition: opacity 600ms ease;
}

.portrait:hover .portrait-tint {
  opacity: 0.6;
}

.portrait-scan {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 0%, rgba(185, 205, 255, 0.0) 44%, rgba(185, 205, 255, 0.35) 50%, transparent 52%);
  mix-blend-mode: screen;
  animation: scanY 4.5s var(--ease-in-out) infinite;
}

.portrait-lines {
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(180deg, rgba(255, 255, 255, 0.045) 0 1px, transparent 1px 4px);
  pointer-events: none;
}

.portrait-hud {
  position: absolute;
  inset: 22px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: #eef0f4;
  font-size: 0.6rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  pointer-events: none;
  transform: translateZ(40px);
}

.ph-top {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: flex-start;
  border-radius: 999px;
  background: rgba(5, 6, 8, 0.55);
  padding: 6px 10px;
  backdrop-filter: blur(6px);
}

.rec {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #ff5d6c;
  animation: blink 1.4s steps(1) infinite;
}

.ph-bottom {
  display: grid;
  gap: 4px;
}

.float-obj {
  position: absolute;
  z-index: 3;
  pointer-events: none;
}

.float-obj.sphere {
  top: 4%;
  left: 2%;
  transform: translate3d(calc(var(--mx) * 26px), calc(var(--my) * 26px), 0);
}

.float-obj.sphere > :deep(*) {
  animation: floaty 7s ease-in-out infinite;
}

.float-obj.star {
  right: 0;
  bottom: 14%;
  transform: translate3d(calc(var(--mx) * 40px), calc(var(--my) * 40px), 0);
}

.float-obj.star-sm {
  top: 18%;
  right: 8%;
  transform: translate3d(calc(var(--mx) * -30px), calc(var(--my) * -30px), 0);
  animation: floaty 5s ease-in-out infinite;
}

.chip-float {
  bottom: -2%;
  left: 14%;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  border: 1px solid var(--line-2);
  border-radius: 999px;
  background: color-mix(in srgb, var(--bg) 70%, transparent);
  padding: 8px 14px;
  color: var(--ink-2);
  font-size: 0.62rem;
  letter-spacing: 0.1em;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  transform: translate3d(calc(var(--mx) * 18px), calc(var(--my) * 18px), 0);
}

/* ---------- Footer row ---------- */
.hero-foot {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 28px;
}

.hero-modules {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
  flex: 1;
  max-width: 980px;
}

.hero-modules li {
  position: relative;
  display: grid;
  gap: 6px;
  border-top: 1px solid var(--line-2);
  padding-top: 12px;
}

.hero-modules li::before {
  position: absolute;
  top: -1px;
  left: 0;
  width: 100%;
  height: 1px;
  background: var(--blue-2);
  content: '';
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 700ms var(--ease-out);
}

.hero-modules li:hover::before {
  transform: scaleX(1);
}

.hm-index {
  color: var(--faint);
  font-size: 0.58rem;
}

.hero-modules strong {
  font-family: var(--display-font);
  font-size: 0.9rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.hero-modules small {
  color: var(--muted);
  font-size: 0.74rem;
  line-height: 1.45;
}

.scroll-cue {
  display: grid;
  justify-items: center;
  gap: 10px;
  flex: 0 0 auto;
  color: var(--muted);
  font-size: 0.6rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.scroll-mouse {
  position: relative;
  width: 22px;
  height: 34px;
  border: 1px solid var(--line-strong);
  border-radius: 12px;
}

.scroll-mouse i {
  position: absolute;
  top: 7px;
  left: 50%;
  width: 2px;
  height: 6px;
  margin-left: -1px;
  border-radius: 2px;
  background: var(--ink);
  animation: wheel 1.8s var(--ease-in-out) infinite;
}

@keyframes floorMove {
  to {
    background-position: 0 70px;
  }
}

@keyframes lineTravel {
  from {
    top: -10%;
  }
  to {
    top: 110%;
  }
}

@keyframes wheel {
  0% {
    opacity: 0;
    transform: translateY(-3px);
  }
  30% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: translateY(12px);
  }
}

/* ---------- Responsive ---------- */
@media (max-width: 1100px) {
  .hero-modules {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 900px) {
  .hero {
    min-height: auto;
    padding-top: 84px;
  }

  .hero-hud .hud-mid {
    display: none;
  }

  .hero-grid {
    grid-template-columns: 1fr;
    gap: 56px;
  }

  .hero-visual {
    width: min(100%, 440px);
    justify-self: center;
    padding: 24px 12px;
  }

  .portrait-wrap {
    width: min(100%, 340px);
  }

  .hero-globe :deep(svg) {
    width: min(92vw, 420px);
  }

  .hero-foot {
    margin-top: 40px;
  }

  .scroll-cue {
    display: none;
  }
}

@media (max-width: 520px) {
  .hero-hud span:last-child {
    display: none;
  }

  .hero-status {
    font-size: 0.72rem;
  }

  .hero-name-row {
    flex-wrap: wrap;
    align-items: flex-end;
  }

  .hero-modules {
    grid-template-columns: 1fr 1fr;
  }

  .hero-modules small {
    font-size: 0.7rem;
  }

  .float-obj.star {
    right: -4px;
  }

  .chip-float {
    left: -4px;
  }
}
</style>
