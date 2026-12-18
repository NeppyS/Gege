<template>
  <footer class="site-footer">
    <MarqueeBand :words="[profile.name, 'Systems that keep work moving']" variant="big" :duration="36" />

    <div class="shell footer-grid">
      <div class="footer-cta" v-reveal="'up'">
        <p class="label">Next step</p>
        <a v-magnetic="0.2" class="footer-email" :href="`mailto:${profile.email}`" data-cursor="open" data-cursor-label="Email">
          <span data-magnetic-inner>{{ profile.email }}</span>
        </a>
        <p class="footer-availability"><span class="status-dot"></span>{{ profile.availability }}</p>
      </div>

      <nav class="footer-col" aria-label="Footer navigation" v-reveal="{ type: 'up', stagger: 50 }">
        <p class="mono footer-head" data-reveal-item>Index</p>
        <a v-for="link in footerLinks" :key="link.page" data-reveal-item class="u-link" :href="link.href">
          {{ link.name }}
        </a>
      </nav>

      <div class="footer-col" v-reveal="{ type: 'up', stagger: 50, delay: 100 }">
        <p class="mono footer-head" data-reveal-item>Elsewhere</p>
        <a
          v-for="social in socials"
          :key="social.name"
          data-reveal-item
          class="u-link"
          :href="social.href"
          :target="social.href.startsWith('mailto') ? undefined : '_blank'"
          rel="noopener noreferrer"
        >
          {{ social.name }} <span aria-hidden="true">↗</span>
        </a>
      </div>

      <div class="footer-col" v-reveal="{ type: 'up', delay: 200 }">
        <p class="mono footer-head">Local time</p>
        <p class="footer-clock display">{{ time }}</p>
        <p class="mono footer-small">{{ profile.location }} · UTC+8</p>
      </div>
    </div>

    <div class="shell footer-base mono">
      <span>© {{ year }} {{ profile.shortName.toUpperCase() }} ILON</span>
      <span class="footer-built">Built with Vue 3 · Vite · Canvas</span>
      <button class="to-top" type="button" @click="toTop">
        Back to top <span aria-hidden="true">↑</span>
      </button>
    </div>
  </footer>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import MarqueeBand from './MarqueeBand.vue'
import { navLinks, profile, socials } from '../data/portfolio'
import { scrollToTop } from '../composables/motion'

defineOptions({ name: 'SiteFooter' })

const year = new Date().getFullYear()
const footerLinks = [...navLinks, { name: 'Photography', page: 'photography', href: '/photography' }]
const time = ref('--:--')

const formatter = new Intl.DateTimeFormat('en-GB', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: false,
  timeZone: 'Asia/Manila',
})
let timer = 0
const tick = () => (time.value = formatter.format(new Date()))

const toTop = () => {
  scrollToTop(false)
  document.querySelector('.brand')?.focus({ preventScroll: true })
}

onMounted(() => {
  tick()
  timer = setInterval(tick, 1000)
})
onUnmounted(() => clearInterval(timer))
</script>

<style scoped>
.site-footer {
  position: relative;
  z-index: 2;
  margin-top: clamp(40px, 8vw, 120px);
  border-top: 1px solid var(--line);
  background: linear-gradient(180deg, transparent, color-mix(in srgb, var(--bg-2) 80%, transparent));
}

.footer-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) repeat(3, minmax(0, 0.7fr));
  gap: clamp(28px, 4vw, 64px);
  padding-block: clamp(56px, 8vw, 110px);
}

.footer-cta {
  display: grid;
  align-content: start;
  gap: 18px;
}

.footer-email {
  display: inline-block;
  justify-self: start;
  font-family: var(--display-font);
  font-size: clamp(1rem, 1.75vw, 1.8rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  white-space: nowrap;
  background: var(--chrome);
  background-size: 100% 200%;
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
  transition: filter 400ms ease;
}

.footer-email span {
  display: inline-block;
}

.footer-email:hover {
  filter: drop-shadow(0 0 18px var(--glow));
}

.footer-availability {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--muted);
  font-size: 0.9rem;
}

.footer-col {
  display: grid;
  align-content: start;
  justify-items: start;
  gap: 12px;
}

.footer-head {
  margin-bottom: 6px;
  color: var(--faint);
  font-size: 0.66rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.footer-col .u-link {
  color: var(--ink-2);
  font-size: 0.95rem;
}

.footer-clock {
  font-size: clamp(1.6rem, 2.4vw, 2.2rem);
  font-variant-numeric: tabular-nums;
}

.footer-small {
  color: var(--muted);
  font-size: 0.64rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.footer-base {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
  border-top: 1px solid var(--line);
  padding-block: 22px 30px;
  color: var(--muted);
  font-size: 0.66rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.to-top {
  border: 0;
  background: none;
  color: var(--ink);
  padding: 8px 0;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
}

.to-top span {
  display: inline-block;
  transition: transform 400ms var(--ease-out);
}

.to-top:hover span {
  transform: translateY(-4px);
}

@media (max-width: 900px) {
  .footer-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .footer-cta {
    grid-column: 1 / -1;
  }
}

@media (max-width: 520px) {
  .footer-email {
    font-size: clamp(0.95rem, 5.2vw, 1.3rem);
  }

  .footer-grid {
    grid-template-columns: 1fr;
  }

  .footer-built {
    display: none;
  }
}
</style>
