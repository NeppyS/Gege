<template>
  <div class="sg" :class="{ immersive, 'has-selection': !!selected }">
    <div
      ref="stageRef"
      class="sg-stage"
      data-cursor="drag"
      :data-cursor-label="hovered ? 'Inspect' : 'Drag'"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="onPointerCancel"
      @pointerleave="onPointerLeave"
      @wheel="onWheel"
    >
      <canvas ref="canvasRef" role="img" :aria-label="graphDescription"></canvas>

      <!-- Hover tooltip -->
      <div
        v-if="hovered && hovered !== selected"
        class="sg-tooltip"
        :style="{ transform: `translate3d(${tooltip.x}px, ${tooltip.y}px, 0)` }"
        aria-hidden="true"
      >
        <span class="mono" :style="{ color: clusterColor(hovered.group) }">{{ clusterName(hovered.group) }}</span>
        <strong>{{ hovered.label }}</strong>
        <small>{{ hovered.summary }}</small>
        <em class="mono">{{ degree(hovered) }} links · click to inspect</em>
      </div>

      <!-- HUD: title -->
      <div class="sg-hud sg-hud-tl">
        <p class="mono sg-kicker"><span class="status-dot"></span> sys.intel // knowledge graph</p>
        <p class="sg-stats mono">
          <span><b>{{ model.nodes.length }}</b> nodes</span>
          <span><b>{{ model.edges.length }}</b> links</span>
          <span><b>{{ clusters.length }}</b> clusters</span>
        </p>
      </div>

      <!-- HUD: controls -->
      <div class="sg-hud sg-hud-tr">
        <label v-if="immersive" class="sg-search">
          <span class="sr-only">Find a node</span>
          <input
            v-model="query"
            type="search"
            list="sg-node-list"
            placeholder="Find node…"
            autocomplete="off"
            @keydown.enter.prevent="selectByQuery"
            @change="selectByQuery"
          />
          <datalist id="sg-node-list">
            <option v-for="node in model.nodes" :key="node.id" :value="node.label" />
          </datalist>
        </label>
        <div class="sg-controls" role="group" aria-label="Graph zoom controls">
          <button type="button" aria-label="Zoom in" @click="zoomBy(1.25)">+</button>
          <span class="mono sg-zoom" aria-live="polite">{{ zoomPercent }}%</span>
          <button type="button" aria-label="Zoom out" @click="zoomBy(0.8)">−</button>
          <button type="button" aria-label="Reset view" @click="resetView">⟲</button>
        </div>
        <p class="mono sg-coords" aria-hidden="true">x {{ coords.x }} · y {{ coords.y }}</p>
      </div>

      <!-- HUD: legend / filters -->
      <div class="sg-hud sg-hud-bl">
        <p class="mono sg-legend-title">Clusters · toggle to filter</p>
        <div class="sg-legend">
          <button
            v-for="cluster in clusters"
            :key="cluster.id"
            type="button"
            class="sg-legend-item mono"
            :class="{ off: hiddenClusters.has(cluster.id) }"
            :aria-pressed="!hiddenClusters.has(cluster.id)"
            @click="toggleCluster(cluster.id)"
          >
            <i :style="{ background: cluster.color, boxShadow: `0 0 10px ${cluster.color}` }"></i>
            {{ cluster.label }}
            <small>{{ cluster.count }}</small>
          </button>
        </div>
      </div>

      <p class="mono sg-hint" aria-hidden="true">
        {{ immersive ? 'Drag to pan · scroll / pinch to zoom · click a node' : 'Drag to pan · ctrl + scroll to zoom · click a node' }}
      </p>

      <!-- Inspector -->
      <Transition name="panel">
        <aside v-if="selected" class="sg-panel" aria-label="Node details">
          <header>
            <span class="mono" :style="{ color: clusterColor(selected.group) }">{{ clusterName(selected.group) }}</span>
            <button type="button" class="sg-panel-close" aria-label="Close node details" @click="clearSelection">✕</button>
          </header>
          <h3>{{ selected.label }}</h3>
          <p class="sg-panel-summary">{{ selected.detail || selected.summary }}</p>
          <p class="mono sg-panel-degree">{{ degree(selected) }} connections</p>
          <ul class="sg-panel-links">
            <li v-for="node in neighborsOf(selected)" :key="node.id">
              <button type="button" @click="selectNode(node, true)">
                <i :style="{ background: clusterColor(node.group) }"></i>{{ node.label }}
              </button>
            </li>
          </ul>
        </aside>
      </Transition>
    </div>
  </div>
</template>

<script setup>
import { computed, onMounted, onUnmounted, reactive, ref, shallowRef, watch } from 'vue'
import { focusAreas, skillGroups, systems, workflowSteps } from '../data/portfolio'
import { env, live, whenBooted } from '../composables/motion'

defineOptions({ name: 'SystemsGraph' })

const props = defineProps({
  immersive: { type: Boolean, default: false },
})

/* ------------------------------------------------------------------ */
/* Data model                                                          */
/* ------------------------------------------------------------------ */
const WORLD_W = 1200
const WORLD_H = 820

const clusterMeta = [
  { id: 'core', label: 'Core', color: '#ffffff', ax: 600, ay: 410 },
  { id: 'projects', label: 'Projects', color: '#dfe3ea', ax: 700, ay: 690 },
  { id: 'frontend', label: 'Frontend', color: '#6f8fff', ax: 975, ay: 215 },
  { id: 'backend', label: 'Backend', color: '#8fd3ff', ax: 610, ay: 120 },
  { id: 'business', label: 'Business systems', color: '#c7b7ff', ax: 215, ay: 450 },
  { id: 'data', label: 'Data & tools', color: '#8fe3c9', ax: 1000, ay: 575 },
  { id: 'support', label: 'Support & quality', color: '#f3b8d9', ax: 330, ay: 715 },
  { id: 'workflow', label: 'Workflow', color: '#ffd29a', ax: 240, ay: 160 },
]

const groupCluster = {
  Frontend: 'frontend',
  Backend: 'backend',
  'Business Systems': 'business',
  'Data & Tools': 'data',
  'Support & Quality': 'support',
}

const techCluster = (tech) => {
  const t = tech.toLowerCase()
  if (['next.js', 'react', 'vue 3', 'typescript', 'javascript', 'tailwind css', 'css', 'vite', 'canvas api', 'responsive design', 'accessibility'].includes(t)) return 'frontend'
  if (['node.js', 'directus', 'directus extensions'].includes(t)) return 'backend'
  if (['mysql', 'docker', 'excel', 'vercel', 'git/github'].includes(t)) return 'data'
  if (['pos', 'dms', 'erp'].includes(t)) return 'business'
  return 'support'
}

// Factual cross-links between projects / focus areas and existing skills.
const projectLinks = {
  'BR&V ERP Platform': ['ERP', 'Purchasing', 'Inventory', 'Accounting'],
  'KonekTaV POS': ['POS', 'Technical Support', 'Issue Reproduction'],
  'Company Document Management System': ['Document Management', 'Role-Based Access'],
  'Project Cost Reporting': ['Project Cost Reporting', 'Excel Export'],
  'Purchasing & Inventory Workflows': ['Purchasing', 'Inventory', 'Print/PDF Layouts'],
  'Directus Company Automation': ['Business Logic'],
}
const focusLinks = {
  'ERP systems': 'ERP',
  'POS systems': 'POS',
  'Database work': 'MySQL',
  'Support desk mindset': 'Technical Support',
}

function slugify(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

function buildModel() {
  const nodes = []
  const edges = []
  const byLabel = new Map()
  const edgeKeys = new Set()

  const node = (label, group, weight, summary, detail) => {
    const key = label.toLowerCase()
    if (byLabel.has(key)) return byLabel.get(key)
    const created = { id: `${group}-${slugify(label)}`, label, group, weight, summary, detail }
    nodes.push(created)
    byLabel.set(key, created)
    return created
  }

  const link = (a, b, weight = 1) => {
    if (!a || !b || a === b) return
    const key = [a.id, b.id].sort().join('|')
    if (edgeKeys.has(key)) return
    edgeKeys.add(key)
    edges.push({ id: key, source: a.id, target: b.id, weight })
  }

  const core = node('Nephten', 'core', 2.4, 'Full-stack developer & IT systems specialist')
  const projectsHub = node('Systems work', 'projects', 1.5, 'Production and public projects')
  const workflowHub = node('Workflow', 'workflow', 1.4, 'How reported issues become stable workflows')
  link(core, projectsHub, 1.4)
  link(core, workflowHub, 1.2)

  skillGroups.forEach((group) => {
    const cluster = groupCluster[group.title] || 'support'
    const hub = node(group.title, cluster, 1.45, `${group.title} capability group`)
    link(core, hub, 1.5)
    group.items.forEach((item) => link(hub, node(item, cluster, 0.8, `${group.title} skill`), 0.8))
  })

  focusAreas.forEach((area) => {
    const n = node(area.title, 'business', 1, 'Focus area', area.text)
    link(byLabel.get('business systems'), n, 0.9)
    link(n, byLabel.get(focusLinks[area.title]?.toLowerCase()), 0.6)
  })

  workflowSteps.forEach((step) => {
    link(workflowHub, node(step.title, 'workflow', 1.05, 'Workflow step', step.text), 0.9)
  })

  systems.forEach((system) => {
    const n = node(system.title, 'projects', 1.2, system.meta, system.text)
    link(projectsHub, n, 1)
    system.stack.forEach((tech) => link(n, node(tech, techCluster(tech), 0.75, 'Connected tool'), 0.6))
    ;(projectLinks[system.title] || []).forEach((label) => link(n, byLabel.get(label.toLowerCase()), 0.6))
  })

  return { nodes, edges }
}

const model = buildModel()
const clusters = clusterMeta.map((c) => ({ ...c, count: model.nodes.filter((n) => n.group === c.id).length }))
const clusterById = new Map(clusterMeta.map((c) => [c.id, c]))
const clusterName = (id) => clusterById.get(id)?.label || id
const clusterColor = (id) => clusterById.get(id)?.color || '#ffffff'
const graphDescription = `Interactive knowledge graph with ${model.nodes.length} nodes and ${model.edges.length} links across ${clusterMeta.length} clusters: skills, tools, projects, and workflow steps. Use the search, cluster filters, and the node detail panel to explore with a keyboard.`

// Adjacency
const adjacency = new Map(model.nodes.map((n) => [n.id, new Set()]))
model.edges.forEach((e) => {
  adjacency.get(e.source).add(e.target)
  adjacency.get(e.target).add(e.source)
})
const nodeById = new Map()
const degree = (n) => adjacency.get(n.id)?.size || 0
const neighborsOf = (n) =>
  [...(adjacency.get(n.id) || [])]
    .map((id) => nodeById.get(id))
    .filter(Boolean)
    .sort((a, b) => b.weight - a.weight || a.label.localeCompare(b.label))

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */
const stageRef = ref(null)
const canvasRef = ref(null)
const hovered = shallowRef(null)
const selected = shallowRef(null)
const tooltip = reactive({ x: 0, y: 0 })
const coords = reactive({ x: '000', y: '000' })
const query = ref('')
const hiddenClusters = reactive(new Set())
// Plain object on purpose: read hundreds of times per frame.
const camera = { k: 1, tx: 0, ty: 0 }
const zoomK = ref(1)
const zoomPercent = computed(() => Math.round((zoomK.value * 100) / (fitK || 1)))

let ctx
let width = 0
let height = 0
let dpr = 1
let fitK = 1
let gNodes = []
let gEdges = []
let frame = 0
let running = false
let inView = false
let lastTime = 0
let introStart = 0
let needsDraw = true
let resizeObserver
let bgCanvas = null
let currentFont = ''
const setFont = (font) => {
  if (font !== currentFont) {
    ctx.font = font
    currentFont = font
  }
}
let io
const sprites = new Map()

/* ------------------------------------------------------------------ */
/* Layout + simulation                                                 */
/* ------------------------------------------------------------------ */
function computeDepths() {
  const depth = new Map([['core-nephten', 0]])
  const queue = ['core-nephten']
  while (queue.length) {
    const id = queue.shift()
    adjacency.get(id).forEach((next) => {
      if (!depth.has(next)) {
        depth.set(next, depth.get(id) + 1)
        queue.push(next)
      }
    })
  }
  return depth
}

function setup() {
  const depths = computeDepths()
  const groups = new Map()
  model.nodes.forEach((n) => {
    if (!groups.has(n.group)) groups.set(n.group, [])
    groups.get(n.group).push(n)
  })

  const placed = new Map()
  groups.forEach((list, group) => {
    const c = clusterById.get(group)
    const sorted = [...list].sort((a, b) => b.weight - a.weight || a.label.localeCompare(b.label))
    const orbit = group === 'core' ? [] : sorted.slice(1)
    const ring1 = Math.min(orbit.length, 8)
    sorted.forEach((n, i) => {
      let x = c.ax
      let y = c.ay
      if (group !== 'core' && i > 0) {
        const oi = i - 1
        const second = oi >= ring1
        const ri = second ? oi - ring1 : oi
        const count = second ? orbit.length - ring1 : ring1
        const angle = (ri / Math.max(count, 1)) * Math.PI * 2 + (second ? 0.3 : -0.5)
        const r = second ? 128 : 78
        x += Math.cos(angle) * r
        y += Math.sin(angle) * r * 0.82
      }
      placed.set(n.id, { x, y, hub: i === 0 })
    })
  })

  gNodes = model.nodes.map((n, index) => {
    const p = placed.get(n.id)
    const g = {
      ...n,
      x: p.x,
      y: p.y,
      bx: p.x,
      by: p.y,
      hx: p.x,
      hy: p.y,
      vx: 0,
      vy: 0,
      hub: p.hub,
      r: 3 + n.weight * (p.hub ? 4.4 : 3.3),
      phase: index * 0.91 + n.label.length * 0.17,
      depth: depths.get(n.id) ?? 3,
      appear: 0,
    }
    nodeById.set(n.id, g)
    return g
  })

  const byId = new Map(gNodes.map((n) => [n.id, n]))
  gEdges = model.edges.map((e, i) => ({
    ...e,
    a: byId.get(e.source),
    b: byId.get(e.target),
    ambient: i % 7 === 0,
    offset: (i * 0.137) % 1,
  }))
}

let dragged = null

function simulate(dt, time) {
  const t = time / 1000
  for (const n of gNodes) {
    const amp = n.hub ? 4 : 8
    n.hx = n.bx + Math.cos(t * 0.45 + n.phase) * amp
    n.hy = n.by + Math.sin(t * 0.36 + n.phase * 1.2) * amp * 0.7
  }

  for (const e of gEdges) {
    const dx = e.b.x - e.a.x
    const dy = e.b.y - e.a.y
    const d = Math.hypot(dx, dy) || 1
    const rest = Math.hypot(e.b.hx - e.a.hx, e.b.hy - e.a.hy) || 60
    const f = (d - rest) * (e.a.group === e.b.group ? 0.0009 : 0.0002)
    const fx = (dx / d) * f
    const fy = (dy / d) * f
    if (e.a !== dragged) {
      e.a.vx += fx
      e.a.vy += fy
    }
    if (e.b !== dragged) {
      e.b.vx -= fx
      e.b.vy -= fy
    }
  }

  for (let i = 0; i < gNodes.length; i++) {
    const a = gNodes[i]
    for (let j = i + 1; j < gNodes.length; j++) {
      const b = gNodes[j]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const min = a.r + b.r + (a.group === b.group ? 14 : 22)
      if (Math.abs(dx) > min || Math.abs(dy) > min) continue
      const d = Math.max(Math.hypot(dx, dy), 1)
      if (d >= min) continue
      const f = (min - d) * 0.016
      const fx = (dx / d) * f
      const fy = (dy / d) * f
      if (a !== dragged) {
        a.vx -= fx
        a.vy -= fy
      }
      if (b !== dragged) {
        b.vx += fx
        b.vy += fy
      }
    }
  }

  for (const n of gNodes) {
    if (n === dragged) continue
    const pull = n.hub ? 0.05 : 0.04
    n.vx = Math.max(-7, Math.min(7, (n.vx + (n.hx - n.x) * pull) * 0.7))
    n.vy = Math.max(-7, Math.min(7, (n.vy + (n.hy - n.y) * pull) * 0.7))
    n.x += n.vx * dt
    n.y += n.vy * dt
  }
}

/* ------------------------------------------------------------------ */
/* Camera                                                              */
/* ------------------------------------------------------------------ */
const toScreen = (x, y) => [x * camera.k + camera.tx, y * camera.k + camera.ty]
const toWorld = (sx, sy) => [(sx - camera.tx) / camera.k, (sy - camera.ty) / camera.k]

function fitView() {
  // Immersive mode reserves room for the floating nav/HUD (top) and legend (bottom).
  const top = props.immersive ? (width < 760 ? 200 : 150) : 60
  const bottom = props.immersive ? (width < 760 ? 120 : 110) : 90
  const usable = Math.max(200, height - top - bottom)
  fitK = Math.min(width / WORLD_W, usable / WORLD_H) * 0.96
  camera.k = fitK
  camera.tx = (width - WORLD_W * fitK) / 2
  camera.ty = top + (usable - WORLD_H * fitK) / 2
  needsDraw = true
}

let camAnim = 0
function animateCamera(target, duration = 700) {
  cancelAnimationFrame(camAnim)
  const from = { ...camera }
  const start = performance.now()
  const ease = (t) => 1 - Math.pow(1 - t, 4)
  const tick = (now) => {
    const t = env.reducedMotion ? 1 : Math.min(1, (now - start) / duration)
    const e = ease(t)
    camera.k = from.k + (target.k - from.k) * e
    camera.tx = from.tx + (target.tx - from.tx) * e
    camera.ty = from.ty + (target.ty - from.ty) * e
    needsDraw = true
    if (t < 1) camAnim = requestAnimationFrame(tick)
  }
  camAnim = requestAnimationFrame(tick)
}

function zoomAt(factor, sx = width / 2, sy = height / 2, animate = true) {
  const k = Math.max(fitK * 0.5, Math.min(fitK * 4, camera.k * factor))
  const [wx, wy] = toWorld(sx, sy)
  const target = { k, tx: sx - wx * k, ty: sy - wy * k }
  if (animate) animateCamera(target, 380)
  else Object.assign(camera, target)
  needsDraw = true
}

const zoomBy = (factor) => zoomAt(factor)

function resetView() {
  const prev = { ...camera }
  fitView()
  const target = { ...camera }
  Object.assign(camera, prev)
  animateCamera(target)
  clearSelection()
}

function focusNode(n) {
  const k = Math.max(camera.k, fitK * 1.6)
  const panelOffset = props.immersive && width > 900 ? -150 : 0
  animateCamera({ k, tx: width / 2 + panelOffset - n.x * k, ty: height / 2 - n.y * k })
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */
function hexToRgb(hex) {
  const v = Number.parseInt(hex.replace('#', ''), 16)
  return `${(v >> 16) & 255}, ${(v >> 8) & 255}, ${v & 255}`
}

function sprite(color) {
  if (sprites.has(color)) return sprites.get(color)
  const s = document.createElement('canvas')
  s.width = s.height = 64
  const c = s.getContext('2d')
  const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
  const rgb = hexToRgb(color)
  g.addColorStop(0, `rgba(${rgb}, 0.55)`)
  g.addColorStop(0.35, `rgba(${rgb}, 0.16)`)
  g.addColorStop(1, `rgba(${rgb}, 0)`)
  c.fillStyle = g
  c.fillRect(0, 0, 64, 64)
  sprites.set(color, s)
  return s
}

function focusSet() {
  const focus = selected.value || hovered.value
  if (!focus) return null
  const set = new Set(adjacency.get(focus.id))
  set.add(focus.id)
  return set
}

const visibleNode = (n) => !hiddenClusters.has(n.group)
const appearOf = (n, time) => {
  if (env.reducedMotion) return 1
  if (!introStart) return 0
  const t = (time - introStart - n.depth * 260 - (n.phase % 1) * 220) / 700
  return Math.max(0, Math.min(1, t))
}

function draw(time) {
  if (!ctx) return
  const focus = focusSet()
  const focusId = (selected.value || hovered.value)?.id
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)

  // Backdrop (pre-rendered once per resize)
  if (bgCanvas) ctx.drawImage(bgCanvas, 0, 0, width, height)

  // Screen-space grid that pans with the camera
  const step = 48 * (camera.k / fitK)
  if (step > 12) {
    ctx.strokeStyle = 'rgba(150, 170, 255, 0.05)'
    ctx.lineWidth = 1
    ctx.beginPath()
    for (let x = ((camera.tx % step) + step) % step; x < width; x += step) {
      ctx.moveTo(x, 0)
      ctx.lineTo(x, height)
    }
    for (let y = ((camera.ty % step) + step) % step; y < height; y += step) {
      ctx.moveTo(0, y)
      ctx.lineTo(width, y)
    }
    ctx.stroke()
  }

  const [cx, cy] = toScreen(600, 410)

  // Radar rings + sweep around the core
  ctx.strokeStyle = 'rgba(185, 205, 255, 0.07)'
  ctx.setLineDash([2, 6])
  for (let r = 1; r <= 4; r++) {
    ctx.beginPath()
    ctx.arc(cx, cy, r * 120 * camera.k, 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.setLineDash([])
  if (!env.reducedMotion && ctx.createConicGradient) {
    const sweep = ctx.createConicGradient((time / 2600) % (Math.PI * 2), cx, cy)
    sweep.addColorStop(0, 'rgba(111, 143, 255, 0.10)')
    sweep.addColorStop(0.08, 'rgba(111, 143, 255, 0)')
    sweep.addColorStop(1, 'rgba(111, 143, 255, 0)')
    ctx.fillStyle = sweep
    ctx.beginPath()
    ctx.arc(cx, cy, 480 * camera.k, 0, Math.PI * 2)
    ctx.fill()
  }

  // Cluster guides
  setFont(`500 ${Math.round(Math.max(9, 10 * Math.min(1.4, camera.k / fitK)))}px "JetBrains Mono", monospace`)
  ctx.textAlign = 'center'
  clusterMeta.forEach((c) => {
    if (c.id === 'core') return
    const [x, y] = toScreen(c.ax, c.ay)
    const rgb = hexToRgb(c.color)
    const hidden = hiddenClusters.has(c.id)
    ctx.strokeStyle = `rgba(${rgb}, ${hidden ? 0.03 : 0.12})`
    ctx.setLineDash([3, 9])
    ctx.beginPath()
    ctx.arc(x, y, 165 * camera.k, 0, Math.PI * 2)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = `rgba(${rgb}, ${hidden ? 0.15 : 0.5})`
    ctx.fillText(c.label.toUpperCase(), x, y - 165 * camera.k - 8)
  })

  // Edges — resting edges are batched into one path; lit/animating ones drawn individually.
  const restAlpha = focus ? 0.04 : 0.16
  ctx.beginPath()
  let restCount = 0
  for (const e of gEdges) {
    const lit = focus && focusId && (e.a.id === focusId || e.b.id === focusId)
    if (lit || !visibleNode(e.a) || !visibleNode(e.b)) continue
    if (appearOf(e.a, time) < 1 || appearOf(e.b, time) < 1) continue
    const [ax, ay] = toScreen(e.a.x, e.a.y)
    const [bx, by] = toScreen(e.b.x, e.b.y)
    ctx.moveTo(ax, ay)
    ctx.lineTo(bx, by)
    restCount++
  }
  if (restCount) {
    ctx.strokeStyle = `rgba(200, 212, 240, ${restAlpha})`
    ctx.lineWidth = 0.7
    ctx.stroke()
  }

  for (const e of gEdges) {
    const va = visibleNode(e.a) && visibleNode(e.b)
    const ap = Math.min(appearOf(e.a, time), appearOf(e.b, time))
    if (!ap) continue
    const lit = focus && focusId && (e.a.id === focusId || e.b.id === focusId)
    const resting = !lit && va && ap === 1
    if (resting) {
      // already drawn in the batch; only add its ambient data pulse
      if (!env.reducedMotion && !focus && e.ambient) {
        const [ax, ay] = toScreen(e.a.x, e.a.y)
        const [bx, by] = toScreen(e.b.x, e.b.y)
        const p = (time / 2600 + e.offset) % 1
        ctx.fillStyle = 'rgba(185, 205, 255, 0.55)'
        ctx.beginPath()
        ctx.arc(ax + (bx - ax) * p, ay + (by - ay) * p, 1.4, 0, Math.PI * 2)
        ctx.fill()
      }
      continue
    }
    let alpha = lit ? 0.75 : focus ? 0.04 : 0.16
    if (!va) alpha = 0.02
    const [ax, ay] = toScreen(e.a.x, e.a.y)
    const [bx, by] = toScreen(e.b.x, e.b.y)
    const color = lit ? hexToRgb(clusterColor(e.a.id === focusId ? e.b.group : e.a.group)) : '200, 212, 240'
    ctx.strokeStyle = `rgba(${color}, ${(alpha * ap).toFixed(3)})`
    ctx.lineWidth = lit ? 1.4 : 0.7
    ctx.beginPath()
    ctx.moveTo(ax, ay)
    ctx.lineTo(ax + (bx - ax) * ap, ay + (by - ay) * ap)
    ctx.stroke()

    // Data pulses
    if (!env.reducedMotion && va && ap === 1 && (lit || (!focus && e.ambient))) {
      const p = (time / (lit ? 1100 : 2600) + e.offset) % 1
      const dir = lit && e.b.id === focusId ? 1 - p : p
      ctx.fillStyle = lit ? `rgba(${color}, 0.95)` : 'rgba(185, 205, 255, 0.55)'
      ctx.beginPath()
      ctx.arc(ax + (bx - ax) * dir, ay + (by - ay) * dir, lit ? 2.2 : 1.4, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  // Nodes
  const showAllLabels = camera.k / fitK > 1.35
  ctx.textBaseline = 'middle'
  for (const n of gNodes) {
    const ap = appearOf(n, time)
    if (!ap) continue
    const visible = visibleNode(n)
    const inFocus = !focus || focus.has(n.id)
    const isFocus = n.id === focusId
    const dim = !visible ? 0.08 : inFocus ? 1 : 0.18
    const [x, y] = toScreen(n.x, n.y)
    const scale = Math.min(1.5, camera.k / fitK) ** 0.6
    const r = n.r * scale * (0.4 + ap * 0.6) * (isFocus ? 1.25 : 1)
    const color = clusterColor(n.group)
    const rgb = hexToRgb(color)

    ctx.globalAlpha = dim * ap
    const glow = r * (isFocus ? 7 : n.hub ? 5 : 3.6)
    ctx.drawImage(sprite(color), x - glow, y - glow, glow * 2, glow * 2)

    ctx.fillStyle = `rgba(${rgb}, 0.92)`
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(5, 7, 12, 0.8)'
    ctx.beginPath()
    ctx.arc(x, y, Math.max(1.2, r * 0.34), 0, Math.PI * 2)
    ctx.fill()

    if (n.hub || isFocus) {
      ctx.strokeStyle = `rgba(${rgb}, ${isFocus ? 0.9 : 0.45})`
      ctx.lineWidth = 1
      ctx.setLineDash([3, 4])
      ctx.lineDashOffset = env.reducedMotion ? 0 : -time / 60
      ctx.beginPath()
      ctx.arc(x, y, r + 6, 0, Math.PI * 2)
      ctx.stroke()
      ctx.setLineDash([])
    }

    const labelled = n.hub || isFocus || (focus && inFocus) || showAllLabels
    if (labelled && visible) {
      const right = x < width * 0.78
      ctx.textAlign = right ? 'left' : 'right'
      setFont(
        isFocus
          ? '700 12px "JetBrains Mono", monospace'
          : n.hub
            ? '600 11px "JetBrains Mono", monospace'
            : '500 10px "JetBrains Mono", monospace',
      )
      ctx.fillStyle = isFocus ? '#ffffff' : `rgba(238, 240, 244, ${n.hub ? 0.85 : 0.68})`
      ctx.fillText(n.label, x + (r + 10) * (right ? 1 : -1), y)
    }
    ctx.globalAlpha = 1
  }
  needsDraw = false
  if (zoomK.value !== camera.k) zoomK.value = camera.k
}

let tick = 0
let lastScrollY = 0
let scrollQuietAt = 0

function loop(time) {
  if (!running) return
  frame = requestAnimationFrame(loop)
  // Throttle when nobody is interacting: ambient motion at ~30fps, and ~20fps while
  // the page is being scrolled (the graph is just passing by). Direct interaction
  // (hover, drag, pan, zoom, selection) keeps it at full rate via needsDraw.
  if (live.scrollY !== lastScrollY) {
    lastScrollY = live.scrollY
    scrollQuietAt = time + 180
  }
  const interacting = needsDraw || dragged || panStart || pinchStart || hovered.value
  if (!interacting) {
    tick = (tick + 1) % 6
    if (tick % (time < scrollQuietAt ? 3 : 2) !== 0) return
  }
  const dt = lastTime ? Math.min((time - lastTime) / 16.67, 3) : 1
  lastTime = time
  const intro = introStart && time - introStart < 4000
  if (!env.reducedMotion) {
    simulate(dt, time)
    draw(time)
  } else if (needsDraw || intro) {
    draw(time)
  }
}

function start() {
  if (running || !inView || !env.pageVisible) return
  running = true
  lastTime = 0
  frame = requestAnimationFrame(loop)
}

function stop() {
  running = false
  cancelAnimationFrame(frame)
}

function resize() {
  const stage = stageRef.value
  const canvas = canvasRef.value
  if (!stage || !canvas) return
  const rect = stage.getBoundingClientRect()
  width = Math.max(300, Math.floor(rect.width))
  height = Math.max(320, Math.floor(rect.height))
  dpr = Math.min(window.devicePixelRatio || 1, env.lowPower ? 1.25 : 2)
  canvas.width = Math.floor(width * dpr)
  canvas.height = Math.floor(height * dpr)
  ctx = canvas.getContext('2d')
  currentFont = ''
  bgCanvas = document.createElement('canvas')
  bgCanvas.width = Math.max(1, Math.floor(width / 2))
  bgCanvas.height = Math.max(1, Math.floor(height / 2))
  const bctx = bgCanvas.getContext('2d')
  const bw = bgCanvas.width
  const bh = bgCanvas.height
  const bg = bctx.createRadialGradient(bw * 0.5, bh * 0.45, 5, bw * 0.5, bh * 0.5, Math.max(bw, bh) * 0.75)
  bg.addColorStop(0, '#0d1220')
  bg.addColorStop(0.6, '#07090f')
  bg.addColorStop(1, '#030407')
  bctx.fillStyle = bg
  bctx.fillRect(0, 0, bw, bh)
  fitView()
  draw(performance.now())
}

/* ------------------------------------------------------------------ */
/* Interaction                                                         */
/* ------------------------------------------------------------------ */
const pointers = new Map()
let panStart = null
let pinchStart = null
let moved = false
let downOnCanvas = false

const localPoint = (event) => {
  const rect = canvasRef.value.getBoundingClientRect()
  return [event.clientX - rect.left, event.clientY - rect.top]
}

function hitTest(sx, sy) {
  const [wx, wy] = toWorld(sx, sy)
  let best = null
  let bestD = Infinity
  for (const n of gNodes) {
    if (!visibleNode(n)) continue
    const d = Math.hypot(n.x - wx, n.y - wy)
    const reach = n.r + 10 / camera.k
    if (d < reach && d < bestD) {
      best = n
      bestD = d
    }
  }
  return best
}

function onPointerDown(event) {
  downOnCanvas = event.target === canvasRef.value
  if (!downOnCanvas) return
  const [sx, sy] = localPoint(event)
  pointers.set(event.pointerId, { x: sx, y: sy })
  moved = false

  if (pointers.size === 2) {
    const [p1, p2] = [...pointers.values()]
    pinchStart = { d: Math.hypot(p1.x - p2.x, p1.y - p2.y), k: camera.k, mx: (p1.x + p2.x) / 2, my: (p1.y + p2.y) / 2 }
    dragged = null
    panStart = null
    return
  }

  const node = hitTest(sx, sy)
  if (node) dragged = node
  else panStart = { x: sx, y: sy, tx: camera.tx, ty: camera.ty }
  stageRef.value.setPointerCapture?.(event.pointerId)
}

function onPointerMove(event) {
  const [sx, sy] = localPoint(event)
  const [wx, wy] = toWorld(sx, sy)
  coords.x = String(Math.round(wx)).padStart(3, '0')
  coords.y = String(Math.round(wy)).padStart(3, '0')

  if (pointers.has(event.pointerId)) {
    const prev = pointers.get(event.pointerId)
    if (Math.hypot(prev.x - sx, prev.y - sy) > 3) moved = true
    pointers.set(event.pointerId, { x: sx, y: sy })
  }

  if (pinchStart && pointers.size === 2) {
    const [p1, p2] = [...pointers.values()]
    const d = Math.hypot(p1.x - p2.x, p1.y - p2.y)
    const k = Math.max(fitK * 0.5, Math.min(fitK * 4, pinchStart.k * (d / pinchStart.d)))
    const [mwx, mwy] = toWorld(pinchStart.mx, pinchStart.my)
    camera.k = k
    camera.tx = pinchStart.mx - mwx * k
    camera.ty = pinchStart.my - mwy * k
    needsDraw = true
    return
  }

  if (dragged && moved) {
    dragged.x = wx
    dragged.y = wy
    dragged.vx = dragged.vy = 0
    hovered.value = dragged
    needsDraw = true
  } else if (panStart) {
    camera.tx = panStart.tx + (sx - panStart.x)
    camera.ty = panStart.ty + (sy - panStart.y)
    needsDraw = true
  } else if (event.pointerType === 'mouse') {
    const hit = hitTest(sx, sy)
    if (hit !== hovered.value) {
      hovered.value = hit
      needsDraw = true
    }
  }

  if (hovered.value) {
    tooltip.x = Math.min(sx + 18, width - 240)
    tooltip.y = Math.min(sy + 18, height - 120)
  }
}

function onPointerUp(event) {
  const [sx, sy] = localPoint(event)
  const wasDrag = moved
  pointers.delete(event.pointerId)
  stageRef.value?.releasePointerCapture?.(event.pointerId)

  if (pinchStart) {
    if (pointers.size < 2) pinchStart = null
    return
  }

  // Pointer capture retargets pointerup to the stage, so rely on where it started.
  if (!wasDrag && downOnCanvas) {
    const hit = hitTest(sx, sy)
    if (hit) selectNode(hit)
    else clearSelection()
  }
  dragged = null
  panStart = null
  downOnCanvas = false
}

function onPointerCancel(event) {
  pointers.delete(event.pointerId)
  dragged = null
  panStart = null
  pinchStart = null
}

function onPointerLeave() {
  if (!dragged && !panStart) {
    hovered.value = null
    needsDraw = true
  }
}

function onWheel(event) {
  // In the compact (in-page) graph only ctrl/⌘ + wheel zooms, so page scrolling still works.
  if (!props.immersive && !event.ctrlKey && !event.metaKey) return
  event.preventDefault()
  const [sx, sy] = localPoint(event)
  zoomAt(Math.exp(-event.deltaY * 0.0015), sx, sy, false)
}

function selectNode(node, moveCamera = false) {
  const n = nodeById.get(node.id) || node
  selected.value = n
  hovered.value = null
  needsDraw = true
  if (moveCamera || props.immersive) focusNode(n)
}

function clearSelection() {
  selected.value = null
  needsDraw = true
}

function selectByQuery() {
  const q = query.value.trim().toLowerCase()
  if (!q) return
  const match =
    gNodes.find((n) => n.label.toLowerCase() === q) || gNodes.find((n) => n.label.toLowerCase().includes(q))
  if (match) {
    hiddenClusters.delete(match.group)
    selectNode(match, true)
  }
}

function toggleCluster(id) {
  if (hiddenClusters.has(id)) hiddenClusters.delete(id)
  else hiddenClusters.add(id)
  if (selected.value && hiddenClusters.has(selected.value.group)) clearSelection()
  needsDraw = true
}

watch(
  () => env.pageVisible,
  (visible) => (visible ? start() : stop()),
)

const onKey = (event) => {
  if (event.key === 'Escape' && selected.value) clearSelection()
}

onMounted(() => {
  setup()
  resize()
  resizeObserver = new ResizeObserver(() => resize())
  resizeObserver.observe(stageRef.value)

  io = new IntersectionObserver(
    ([entry]) => {
      inView = entry.isIntersecting
      if (inView) {
        whenBooted(() => {
          if (!introStart) introStart = performance.now()
        })
        start()
      } else {
        stop()
      }
    },
    { threshold: 0.05 },
  )
  io.observe(stageRef.value)
  window.addEventListener('keydown', onKey)
  document.fonts?.ready.then(() => (needsDraw = true))
})

onUnmounted(() => {
  stop()
  cancelAnimationFrame(camAnim)
  resizeObserver?.disconnect()
  io?.disconnect()
  window.removeEventListener('keydown', onKey)
})
</script>

<style scoped>
.sg {
  position: relative;
  height: 100%;
}

.sg-stage {
  position: relative;
  height: clamp(520px, 62vw, 700px);
  overflow: hidden;
  border: 1px solid var(--line-2);
  border-radius: 24px;
  background: #030407;
  color: #eef0f4;
  box-shadow: var(--shadow);
  touch-action: pan-y;
  user-select: none;
}

.immersive .sg-stage {
  height: 100%;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  touch-action: none;
}

.sg-stage canvas {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

/* HUD */
.sg-hud {
  position: absolute;
  z-index: 3;
  display: grid;
  gap: 10px;
  pointer-events: none;
}

.sg-hud > * {
  pointer-events: auto;
}

.sg-hud-tl {
  top: 18px;
  left: 20px;
}

.immersive .sg-hud-tl {
  top: 96px;
  left: var(--gutter);
}

.sg-kicker {
  display: flex;
  align-items: center;
  gap: 10px;
  color: #eef0f4;
  font-size: 0.66rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.sg-stats {
  display: flex;
  gap: 16px;
  color: #98a0ad;
  font-size: 0.62rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.sg-stats b {
  color: #b9cdff;
  font-weight: 700;
}

.sg-hud-tr {
  top: 18px;
  right: 20px;
  justify-items: end;
}

.immersive .sg-hud-tr {
  top: 96px;
  right: var(--gutter);
}

.sg-search input {
  width: 200px;
  border: 1px solid rgba(214, 224, 255, 0.16);
  border-radius: 999px;
  background: rgba(10, 12, 18, 0.8);
  color: #eef0f4;
  padding: 9px 14px;
  font-family: var(--mono-font);
  font-size: 0.72rem;
}

.sg-search input:focus {
  border-color: #6f8fff;
  outline: none;
}

.sg-controls {
  display: flex;
  align-items: center;
  gap: 4px;
  border: 1px solid rgba(214, 224, 255, 0.16);
  border-radius: 999px;
  background: rgba(10, 12, 18, 0.8);
  padding: 4px;
}

.sg-controls button {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #eef0f4;
  font-size: 1rem;
  transition: background-color 200ms ease;
}

.sg-controls button:hover,
.sg-controls button:focus-visible {
  background: rgba(214, 224, 255, 0.14);
}

.sg-zoom {
  min-width: 44px;
  color: #98a0ad;
  font-size: 0.62rem;
  text-align: center;
}

.sg-coords {
  color: #5b6270;
  font-size: 0.6rem;
  letter-spacing: 0.08em;
}

.sg-hud-bl {
  bottom: 18px;
  left: 20px;
  max-width: min(560px, calc(100% - 40px));
}

.immersive .sg-hud-bl {
  bottom: 28px;
  left: var(--gutter);
}

.sg-legend-title {
  color: #5b6270;
  font-size: 0.58rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.sg-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.sg-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  border: 1px solid rgba(214, 224, 255, 0.14);
  border-radius: 999px;
  background: rgba(10, 12, 18, 0.78);
  color: #c9ced8;
  padding: 6px 10px;
  font-size: 0.6rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  transition:
    opacity 300ms ease,
    border-color 300ms ease;
}

.sg-legend-item:hover {
  border-color: rgba(214, 224, 255, 0.4);
}

.sg-legend-item i {
  width: 7px;
  height: 7px;
  border-radius: 50%;
}

.sg-legend-item small {
  color: #5b6270;
  font-size: inherit;
}

.sg-legend-item.off {
  opacity: 0.4;
  text-decoration: line-through;
}

.sg-hint {
  position: absolute;
  right: 20px;
  bottom: 20px;
  z-index: 3;
  color: #5b6270;
  font-size: 0.58rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  pointer-events: none;
}

.immersive .sg-hint {
  right: var(--gutter);
  bottom: 30px;
}

/* Tooltip */
.sg-tooltip {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 4;
  display: grid;
  gap: 4px;
  width: 220px;
  border: 1px solid rgba(214, 224, 255, 0.18);
  border-radius: 12px;
  background: rgba(8, 10, 16, 0.92);
  padding: 12px 14px;
  pointer-events: none;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.5);
}

.sg-tooltip span {
  font-size: 0.58rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.sg-tooltip strong {
  font-size: 0.95rem;
  line-height: 1.15;
}

.sg-tooltip small {
  color: #98a0ad;
  font-size: 0.78rem;
}

.sg-tooltip em {
  color: #5b6270;
  font-size: 0.58rem;
  font-style: normal;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

/* Inspector panel */
.sg-panel {
  position: absolute;
  top: 70px;
  right: 20px;
  bottom: 60px;
  z-index: 5;
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: min(320px, calc(100% - 40px));
  overflow: hidden;
  border: 1px solid rgba(214, 224, 255, 0.18);
  border-radius: 18px;
  background: rgba(8, 10, 16, 0.9);
  padding: 18px;
  box-shadow: 0 30px 80px rgba(0, 0, 0, 0.6);
}

.immersive .sg-panel {
  top: 200px;
  right: var(--gutter);
  bottom: 80px;
}

.sg-panel header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 0.62rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.sg-panel-close {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 1px solid rgba(214, 224, 255, 0.18);
  border-radius: 50%;
  background: transparent;
  color: #eef0f4;
}

.sg-panel-close:hover,
.sg-panel-close:focus-visible {
  background: #eef0f4;
  color: #050608;
}

.sg-panel h3 {
  font-family: var(--display-font);
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  line-height: 1.15;
}

.sg-panel-summary {
  color: #c9ced8;
  font-size: 0.86rem;
  line-height: 1.6;
}

.sg-panel-degree {
  border-top: 1px solid rgba(214, 224, 255, 0.1);
  padding-top: 12px;
  color: #98a0ad;
  font-size: 0.6rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.sg-panel-links {
  display: grid;
  gap: 4px;
  min-height: 0;
  overflow-y: auto;
  overscroll-behavior: contain;
}

.sg-panel-links button {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: #c9ced8;
  padding: 7px 8px;
  font-size: 0.84rem;
  text-align: left;
  transition: background-color 200ms ease;
}

.sg-panel-links button:hover,
.sg-panel-links button:focus-visible {
  background: rgba(214, 224, 255, 0.08);
  color: #fff;
}

.sg-panel-links i {
  width: 7px;
  height: 7px;
  flex: 0 0 auto;
  border-radius: 50%;
}

.panel-enter-active,
.panel-leave-active {
  transition:
    opacity 400ms ease,
    transform 500ms var(--ease-out);
}

.panel-enter-from,
.panel-leave-to {
  opacity: 0;
  transform: translateX(24px);
}

@media (max-width: 760px) {
  .sg-hud-tr {
    top: auto;
    bottom: 18px;
    right: 14px;
  }

  .immersive .sg-hud-tr {
    top: 150px;
    bottom: auto;
    right: var(--gutter);
  }

  .sg-coords,
  .sg-hint {
    display: none;
  }

  .sg-search input {
    width: 150px;
  }

  .sg-hud-bl {
    left: 14px;
    bottom: 70px;
  }

  .immersive .sg-hud-bl {
    bottom: 18px;
  }

  .sg-legend {
    max-height: 66px;
    overflow: hidden;
  }

  .sg-panel,
  .immersive .sg-panel {
    top: auto;
    left: 12px;
    right: 12px;
    bottom: 12px;
    width: auto;
    max-height: 55%;
  }

  .panel-enter-from,
  .panel-leave-to {
    transform: translateY(24px);
  }
}
</style>
