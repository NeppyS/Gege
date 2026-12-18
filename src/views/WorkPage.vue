<template>
  <div class="work-page">
    <PageHeader
      index="02"
      label="Work"
      path="work"
      title="Recent|systems work"
      kicker="Support, delivery, and production fixes across ERP, document management, and point of sale — plus the public projects that keep my frontend sharp."
      coords="WRK.08"
    >
      <div v-reveal="{ type: 'up', delay: 420 }" class="filters" role="group" aria-label="Filter projects">
        <button
          v-for="option in filters"
          :key="option.id"
          type="button"
          class="filter mono"
          :class="{ active: filter === option.id }"
          :aria-pressed="filter === option.id"
          @click="filter = option.id"
        >
          {{ option.label }} <small>{{ option.count }}</small>
        </button>
      </div>
    </PageHeader>

    <section class="shell" aria-label="Projects">
      <TransitionGroup tag="div" name="grid" class="work-grid">
        <div
          v-for="item in visible"
          :key="item.project.title"
          class="work-cell"
          :class="{ wide: item.wide }"
        >
          <ProjectCard
            :project="item.project"
            :number="item.number"
            :featured="item.wide"
            @open="openCase(item.index)"
          />
        </div>
      </TransitionGroup>
    </section>

    <CaseStudyDialog
      :project="activeCase"
      :number="String(caseIndex + 1).padStart(2, '0')"
      :total="systems.length"
      @close="caseIndex = -1"
      @step="stepCase"
    />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import PageHeader from '../components/PageHeader.vue'
import ProjectCard from '../components/ProjectCard.vue'
import CaseStudyDialog from '../components/CaseStudyDialog.vue'
import { systems } from '../data/portfolio'

defineOptions({ name: 'WorkPage' })

const isPublic = (project) => !!project.href
const filters = [
  { id: 'all', label: 'All', count: systems.length },
  { id: 'production', label: 'Production', count: systems.filter((p) => !isPublic(p)).length },
  { id: 'public', label: 'Public', count: systems.filter(isPublic).length },
]

const filter = ref('all')
const visible = computed(() =>
  systems
    .map((project, index) => ({ project, index, number: String(index + 1).padStart(2, '0') }))
    .filter(({ project }) =>
      filter.value === 'all' ? true : filter.value === 'public' ? isPublic(project) : !isPublic(project),
    )
    .map((item, position) => ({ ...item, wide: position % 5 === 0 })),
)

const caseIndex = ref(-1)
const activeCase = computed(() => systems[caseIndex.value] || null)
const openCase = (index) => (caseIndex.value = index)
const stepCase = (dir) => {
  caseIndex.value = (caseIndex.value + dir + systems.length) % systems.length
}
</script>

<style scoped>
.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 12px;
}

.filter {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 42px;
  border: 1px solid var(--line-2);
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  padding: 0 18px;
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  transition:
    background-color 300ms ease,
    color 300ms ease,
    border-color 300ms ease;
}

.filter small {
  color: var(--faint);
}

.filter:hover {
  border-color: var(--line-strong);
  color: var(--ink);
}

.filter.active {
  border-color: var(--ink);
  background: var(--ink);
  color: var(--bg);
}

.filter.active small {
  color: var(--bg);
  opacity: 0.6;
}

.work-grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.work-cell {
  min-width: 0;
  animation: cellIn 900ms var(--ease-out) both;
}

.work-cell:nth-child(2) {
  animation-delay: 80ms;
}
.work-cell:nth-child(3) {
  animation-delay: 160ms;
}
.work-cell:nth-child(4) {
  animation-delay: 240ms;
}
.work-cell:nth-child(n + 5) {
  animation-delay: 320ms;
}

.work-cell.wide {
  grid-column: span 2;
}

.grid-move {
  transition: transform 700ms var(--ease-out);
}

.grid-enter-active {
  transition:
    opacity 600ms var(--ease-out),
    transform 700ms var(--ease-out);
}

.grid-leave-active {
  position: absolute;
  transition:
    opacity 300ms ease,
    transform 400ms ease;
}

.grid-enter-from,
.grid-leave-to {
  opacity: 0;
  transform: scale(0.94) translateY(20px);
}

@keyframes cellIn {
  from {
    opacity: 0;
    transform: perspective(1000px) rotateX(14deg) translateY(60px);
  }
}

@media (max-width: 1100px) {
  .work-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 720px) {
  .work-grid {
    grid-template-columns: 1fr;
  }

  .work-cell.wide {
    grid-column: auto;
  }
}
</style>
