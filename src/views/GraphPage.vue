<template>
  <section class="graph-page" aria-labelledby="graph-page-title">
    <h1 id="graph-page-title" class="sr-only">Systems graph — skills, tools, projects, and workflow</h1>
    <SystemsGraph immersive />
  </section>
</template>

<script setup>
import SystemsGraph from '../components/SystemsGraph.vue'

defineOptions({ name: 'GraphPage' })
</script>

<style scoped>
.graph-page {
  position: relative;
  height: 100svh;
  min-height: 560px;
  overflow: hidden;
}
</style>
