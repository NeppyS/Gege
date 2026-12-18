<template>
  <header class="section-heading" :class="{ center }">
    <div v-reveal="'wipe'" class="sh-rule">
      <span class="mono sh-index">{{ index }}</span>
      <span class="sh-line"></span>
      <span class="mono sh-label">{{ label }}</span>
    </div>
    <component :is="tag" v-split class="sh-title display glitch" :data-lines="lines">
      {{ title.replaceAll('|', ' ') }}
    </component>
    <p v-if="kicker" v-reveal="{ type: 'blur', delay: 250 }" class="sh-kicker">{{ kicker }}</p>
  </header>
</template>

<script setup>
import { computed } from 'vue'

defineOptions({ name: 'SectionHeading' })
const props = defineProps({
  index: { type: String, required: true },
  label: { type: String, required: true },
  title: { type: String, required: true },
  kicker: { type: String, default: '' },
  tag: { type: String, default: 'h2' },
  center: { type: Boolean, default: false },
})
const lines = computed(() => props.title)
</script>

<style scoped>
.section-heading {
  display: grid;
  gap: clamp(20px, 2.4vw, 32px);
  margin-bottom: clamp(40px, 6vw, 80px);
}

.sh-rule {
  display: flex;
  align-items: center;
  gap: 16px;
  color: var(--muted);
}

.sh-index {
  color: var(--blue-text);
}

.sh-line {
  flex: 1;
  height: 1px;
  background: linear-gradient(90deg, var(--line-strong), var(--line) 60%, transparent);
}

.sh-title {
  max-width: 16ch;
  font-size: clamp(2.2rem, 6.2vw, 5.6rem);
}

.sh-kicker {
  max-width: 58ch;
  color: var(--muted);
  font-size: clamp(1rem, 1.3vw, 1.12rem);
  line-height: 1.7;
}

.center {
  justify-items: center;
  text-align: center;
}

.center .sh-title {
  max-width: 20ch;
}
</style>
