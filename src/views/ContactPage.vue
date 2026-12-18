<template>
  <div class="contact-page">
    <PageHeader
      index="05"
      label="Contact"
      path="contact"
      title="Let’s build|something|dependable."
      kicker="I am open to full-stack, frontend, backend, ERP, and IT systems opportunities — on-site, hybrid, or remote."
      coords="TX.READY"
    />

    <div class="shell contact-layout">
      <!-- Details -->
      <aside class="contact-info">
        <ul v-reveal="{ type: 'up', stagger: 80 }" class="quick" aria-label="Contact details">
          <li data-reveal-item>
            <span class="mono">Email</span>
            <div class="quick-row">
              <a class="quick-value" :href="`mailto:${profile.email}`">{{ profile.email }}</a>
              <button type="button" class="copy-btn mono" @click="copyEmail">
                {{ copied ? 'Copied ✓' : 'Copy' }}
              </button>
            </div>
          </li>
          <li data-reveal-item>
            <span class="mono">GitHub</span>
            <a class="quick-value" :href="githubProfile.href" target="_blank" rel="noopener noreferrer">{{ githubProfile.handle }} ↗</a>
          </li>
          <li data-reveal-item>
            <span class="mono">Location</span>
            <strong class="quick-value">{{ profile.location }}</strong>
          </li>
          <li data-reveal-item>
            <span class="mono">Status</span>
            <strong class="quick-value status"><span class="status-dot"></span>{{ profile.availability }}</strong>
          </li>
        </ul>

        <div v-reveal="{ type: 'fade', delay: 300 }" class="socials" aria-label="Social links">
          <a
            v-for="social in socials"
            :key="social.name"
            v-magnetic="0.25"
            class="chip social"
            :href="social.href"
            :target="social.href.startsWith('mailto') ? undefined : '_blank'"
            rel="noopener noreferrer"
          >
            {{ social.name }} ↗
          </a>
        </div>
        <p class="sr-only" role="status" aria-live="polite">{{ copied ? 'Email address copied to clipboard' : '' }}</p>
      </aside>

      <!-- Terminal form -->
      <form v-reveal="{ type: 'up', delay: 150 }" class="terminal hud-corners" @submit.prevent="submitForm">
        <span class="corner tl"></span><span class="corner tr"></span>
        <span class="corner bl"></span><span class="corner br"></span>
        <header class="term-bar mono">
          <span class="term-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span>compose_message.sh</span>
          <span class="term-state">ready</span>
        </header>

        <fieldset class="reasons">
          <legend class="mono">&gt; select topic</legend>
          <div class="reason-grid">
            <button
              v-for="reason in contactReasons"
              :key="reason"
              type="button"
              class="reason mono"
              :class="{ active: selectedReason === reason }"
              :aria-pressed="selectedReason === reason"
              @click="selectedReason = reason"
            >
              {{ reason }}
            </button>
          </div>
        </fieldset>

        <label class="field">
          <span class="mono">&gt; name</span>
          <input v-model.trim="name" type="text" autocomplete="name" required placeholder="Your name" />
        </label>

        <label class="field">
          <span class="mono">&gt; email</span>
          <input v-model.trim="email" type="email" autocomplete="email" required placeholder="you@company.com" />
        </label>

        <label class="field">
          <span class="mono">&gt; message</span>
          <textarea v-model.trim="message" rows="5" required placeholder="What are you working on?" />
        </label>

        <button v-magnetic="0.2" class="btn btn--primary submit" type="submit">
          <span class="btn-inner" data-magnetic-inner>
            Prepare email <Send :size="16" stroke-width="1.8" />
          </span>
        </button>
        <p v-if="statusMessage" class="status-message mono" role="status" aria-live="polite">
          <span aria-hidden="true">✓</span> {{ statusMessage }}
        </p>
      </form>
    </div>
  </div>
</template>

<script setup>
import { onUnmounted, ref } from 'vue'
import { Send } from 'lucide-vue-next'
import PageHeader from '../components/PageHeader.vue'
import { contactReasons, profile, socials } from '../data/portfolio'

defineOptions({ name: 'ContactPage' })

const name = ref('')
const email = ref('')
const message = ref('')
const selectedReason = ref(contactReasons[0])
const statusMessage = ref('')
const copied = ref(false)
const githubProfile = socials.find((social) => social.name === 'GitHub') || {
  href: 'https://github.com/NeppyS',
  handle: '@NeppyS',
}

let copyTimer = 0
const copyEmail = async () => {
  try {
    await navigator.clipboard.writeText(profile.email)
    copied.value = true
    clearTimeout(copyTimer)
    copyTimer = setTimeout(() => (copied.value = false), 2200)
  } catch {
    window.location.href = `mailto:${profile.email}`
  }
}

const submitForm = () => {
  const subject = encodeURIComponent(`${selectedReason.value} - ${name.value}`)
  const body = encodeURIComponent(
    `Name: ${name.value}\nEmail: ${email.value}\nReason: ${selectedReason.value}\n\n${message.value}`,
  )

  window.location.href = `mailto:${profile.email}?subject=${subject}&body=${body}`
  statusMessage.value = 'Your email app should open with the message prepared.'
}

onUnmounted(() => clearTimeout(copyTimer))
</script>

<style scoped>
.contact-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: clamp(32px, 6vw, 96px);
  align-items: start;
}

.quick {
  display: grid;
  border-top: 1px solid var(--line);
}

.quick li {
  display: grid;
  gap: 8px;
  border-bottom: 1px solid var(--line);
  padding: 20px 0;
}

.quick li > span {
  color: var(--faint);
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.quick-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.quick-value {
  font-family: var(--display-font);
  font-size: clamp(0.95rem, 1.5vw, 1.2rem);
  font-weight: 400;
  overflow-wrap: anywhere;
}

a.quick-value {
  transition: color 300ms ease;
}

a.quick-value:hover {
  color: var(--blue-text);
}

.quick-value.status {
  display: flex;
  align-items: center;
  gap: 12px;
  font-family: var(--body-font);
  font-size: 0.95rem;
  line-height: 1.5;
}

.copy-btn {
  border: 1px solid var(--line-2);
  border-radius: 999px;
  background: transparent;
  color: var(--ink);
  padding: 8px 14px;
  font-size: 0.62rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  transition:
    background-color 300ms ease,
    color 300ms ease;
}

.copy-btn:hover,
.copy-btn:focus-visible {
  background: var(--ink);
  color: var(--bg);
}

.socials {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 28px;
}

.social {
  padding: 10px 16px;
  font-size: 0.7rem;
}

/* Terminal */
.terminal {
  position: relative;
  display: grid;
  gap: 18px;
  border: 1px solid var(--line-2);
  border-radius: 20px;
  background:
    linear-gradient(var(--grid) 1px, transparent 1px) 0 0 / 32px 32px,
    var(--panel);
  padding: 0 clamp(18px, 3vw, 32px) clamp(22px, 3vw, 32px);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.term-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin: 0 calc(-1 * clamp(18px, 3vw, 32px));
  border-bottom: 1px solid var(--line);
  padding: 14px clamp(18px, 3vw, 32px);
  color: var(--muted);
  font-size: 0.64rem;
  letter-spacing: 0.08em;
}

.term-dots {
  display: inline-flex;
  gap: 5px;
}

.term-dots i {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--line-strong);
}

.term-dots i:first-child {
  background: #ff5d6c;
}

.term-state {
  margin-left: auto;
  color: #4ade80;
}

:root[data-theme='light'] .term-state {
  color: #15803d;
}

.term-state::after {
  content: '_';
  animation: blink 1s steps(1) infinite;
}

.reasons {
  margin: 0;
  border: 0;
  padding: 0;
}

.reasons legend,
.field > span {
  margin-bottom: 10px;
  color: var(--blue-text);
  font-size: 0.66rem;
  letter-spacing: 0.08em;
  text-transform: lowercase;
}

.reason-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.reason {
  min-height: 40px;
  border: 1px solid var(--line-2);
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  padding: 0 14px;
  font-size: 0.64rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  transition:
    background-color 300ms ease,
    border-color 300ms ease,
    color 300ms ease;
}

.reason:hover {
  border-color: var(--line-strong);
  color: var(--ink);
}

.reason.active {
  border-color: var(--blue);
  background: var(--blue);
  color: #fff;
}

.field {
  display: grid;
}

.field input,
.field textarea {
  width: 100%;
  border: 0;
  border-bottom: 1px solid var(--line-2);
  border-radius: 0;
  background: transparent;
  color: var(--ink);
  padding: 10px 0 12px;
  font-size: 1.05rem;
  transition: border-color 300ms ease;
}

.field textarea {
  min-height: 120px;
  resize: vertical;
}

.field input::placeholder,
.field textarea::placeholder {
  color: var(--faint);
}

.field input:focus,
.field textarea:focus {
  border-bottom-color: var(--blue-2);
  outline: none;
  box-shadow: 0 1px 0 0 var(--blue-2);
}

.submit {
  justify-self: start;
  margin-top: 6px;
}

.status-message {
  color: #4ade80;
  font-size: 0.7rem;
  letter-spacing: 0.04em;
}

:root[data-theme='light'] .status-message {
  color: #15803d;
}

@media (max-width: 860px) {
  .contact-layout {
    grid-template-columns: 1fr;
  }
}
</style>
