<template>
  <canvas
    ref="canvasRef"
    class="particle-field"
    :style="{ opacity: intensity }"
    aria-hidden="true"
  ></canvas>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from 'vue'
import { env, live } from '../composables/motion'

defineOptions({ name: 'ParticleField' })

const props = defineProps({
  theme: { type: String, default: 'dark' },
  intensity: { type: Number, default: 1 },
})

const canvasRef = ref(null)

let ctx
let width = 0
let height = 0
let dpr = 1
let particles = []
let frame = 0
let running = false
let lastTime = 0
let slowFrames = 0
let budgetScale = 1
let skip = false
let smoothPX = 0
let smoothPY = 0
let lastScroll = 0
let scrollDrift = 0
let colors = { base: '205, 215, 240', accent: '111, 143, 255' }

const LINK_DISTANCE = 128
const CURSOR_RADIUS = 150

const readColors = () => {
  const styles = getComputedStyle(document.documentElement)
  colors = {
    base: styles.getPropertyValue('--particle-rgb').trim() || colors.base,
    accent: styles.getPropertyValue('--particle-accent-rgb').trim() || colors.accent,
  }
}

const targetCount = () => {
  const area = width * height
  let count = Math.round(area / 19000)
  count = Math.max(26, Math.min(count, 90))
  if (width < 768) count = Math.min(count, 34)
  if (env.lowPower) count = Math.round(count * 0.6)
  return Math.round(count * budgetScale)
}

const makeParticle = () => {
  const z = Math.pow(Math.random(), 1.6) * 0.85 + 0.15 // more far particles than near ones
  const kind = Math.random()
  return {
    x: Math.random() * width,
    y: Math.random() * height,
    z,
    vx: (Math.random() - 0.5) * 0.18 * (0.4 + z),
    vy: (Math.random() - 0.5) * 0.14 * (0.4 + z) - 0.03,
    ox: 0, // cursor displacement
    oy: 0,
    r: 0.5 + z * 1.7,
    a: 0.18 + z * 0.6,
    accent: kind > 0.88,
    star: kind < 0.05 && z > 0.45,
    bucket: Math.min(3, Math.floor(((z - 0.15) / 0.85) * 4)),
    phase: Math.random() * Math.PI * 2,
  }
}

const populate = () => {
  const count = targetCount()
  if (particles.length > count) particles.length = count
  while (particles.length < count) particles.push(makeParticle())
}

const resize = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  dpr = Math.min(window.devicePixelRatio || 1, env.lowPower ? 1 : 1.25)
  width = window.innerWidth
  height = window.innerHeight
  canvas.width = Math.floor(width * dpr)
  canvas.height = Math.floor(height * dpr)
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
  ctx = canvas.getContext('2d')
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  populate()
  if (!running) draw(performance.now())
}

const step = (dt, time) => {
  const pointerX = live.pointerActive ? live.pointerX : width / 2
  const pointerY = live.pointerActive ? live.pointerY : height / 2
  smoothPX += (pointerX - width / 2 - smoothPX) * 0.04
  smoothPY += (pointerY - height / 2 - smoothPY) * 0.04

  // Scroll response: velocity nudges particles, scroll offset drives depth parallax.
  const scrollDelta = live.scrollY - lastScroll
  lastScroll = live.scrollY
  scrollDrift += (Math.max(-30, Math.min(30, scrollDelta)) - scrollDrift) * 0.1

  for (const p of particles) {
    p.x += p.vx * dt
    p.y += (p.vy - scrollDrift * 0.06 * p.z) * dt
    // gentle organic wander
    p.vx += Math.sin(time * 0.0003 + p.phase) * 0.0012
    p.vy += Math.cos(time * 0.00025 + p.phase) * 0.0012

    // wrap
    if (p.x < -20) p.x = width + 20
    else if (p.x > width + 20) p.x = -20
    if (p.y < -20) p.y = height + 20
    else if (p.y > height + 20) p.y = -20

    // Cursor repel (displacement eases back home)
    if (live.pointerActive) {
      const sx = p.x + p.ox + smoothPX * -0.04 * p.z
      const sy = p.y + p.oy + smoothPY * -0.04 * p.z
      const dx = sx - live.pointerX
      const dy = sy - live.pointerY
      const dist = Math.hypot(dx, dy)
      if (dist < CURSOR_RADIUS && dist > 0.1) {
        const force = (1 - dist / CURSOR_RADIUS) * 2.4 * p.z
        p.ox += (dx / dist) * force * dt
        p.oy += (dy / dist) * force * dt
      }
    }
    p.ox *= 0.94
    p.oy *= 0.94
  }
}

const screenPos = (p) => {
  const parallaxY = ((live.scrollY * 0.12 * p.z) % (height + 40)) || 0
  let y = p.y + p.oy + smoothPY * -0.04 * p.z - parallaxY
  if (y < -20) y += height + 40
  return {
    x: p.x + p.ox + smoothPX * -0.04 * p.z,
    y,
  }
}

// Batched rendering: geometry is grouped into a few opacity buckets so a frame
// costs ~10 draw calls instead of one per line/dot.
const BUCKETS = 4
const linkPaths = Array.from({ length: BUCKETS }, () => [])
const cursorPaths = Array.from({ length: BUCKETS }, () => [])
let px = new Float32Array(0)
let py = new Float32Array(0)

const draw = (time) => {
  if (!ctx) return
  ctx.clearRect(0, 0, width, height)
  const n = particles.length
  if (px.length < n) {
    px = new Float32Array(n)
    py = new Float32Array(n)
  }
  for (let i = 0; i < n; i++) {
    const pos = screenPos(particles[i])
    px[i] = pos.x
    py[i] = pos.y
  }

  for (let b = 0; b < BUCKETS; b++) {
    linkPaths[b].length = 0
    cursorPaths[b].length = 0
  }

  const maxD2 = LINK_DISTANCE * LINK_DISTANCE
  for (let i = 0; i < n; i++) {
    const a = particles[i]
    if (a.z < 0.4) continue
    for (let j = i + 1; j < n; j++) {
      const b = particles[j]
      if (b.z < 0.4) continue
      const dx = px[i] - px[j]
      const dy = py[i] - py[j]
      const d2 = dx * dx + dy * dy
      if (d2 > maxD2) continue
      const strength = (1 - Math.sqrt(d2) / LINK_DISTANCE) * Math.min(a.z, b.z)
      const bucket = Math.min(BUCKETS - 1, Math.floor(strength * BUCKETS))
      linkPaths[bucket].push(i, j)
    }
  }

  if (live.pointerActive) {
    const reach = CURSOR_RADIUS * 1.25
    for (let i = 0; i < n; i++) {
      if (particles[i].z < 0.35) continue
      const d = Math.hypot(px[i] - live.pointerX, py[i] - live.pointerY)
      if (d > reach) continue
      const strength = (1 - d / reach) * particles[i].z
      cursorPaths[Math.min(BUCKETS - 1, Math.floor(strength * BUCKETS))].push(i)
    }
  }

  ctx.lineWidth = 0.6
  for (let b = 0; b < BUCKETS; b++) {
    const pairs = linkPaths[b]
    if (pairs.length) {
      ctx.strokeStyle = `rgba(${colors.base}, ${(((b + 0.5) / BUCKETS) * 0.22).toFixed(3)})`
      ctx.beginPath()
      for (let k = 0; k < pairs.length; k += 2) {
        ctx.moveTo(px[pairs[k]], py[pairs[k]])
        ctx.lineTo(px[pairs[k + 1]], py[pairs[k + 1]])
      }
      ctx.stroke()
    }
    const near = cursorPaths[b]
    if (near.length) {
      ctx.strokeStyle = `rgba(${colors.accent}, ${(((b + 0.5) / BUCKETS) * 0.35).toFixed(3)})`
      ctx.beginPath()
      for (const i of near) {
        ctx.moveTo(px[i], py[i])
        ctx.lineTo(live.pointerX, live.pointerY)
      }
      ctx.stroke()
    }
  }

  // Dots: bucket by colour + opacity
  for (let pass = 0; pass < 2; pass++) {
    const rgb = pass ? colors.accent : colors.base
    for (let b = 0; b < BUCKETS; b++) {
      let any = false
      ctx.beginPath()
      for (let i = 0; i < n; i++) {
        const p = particles[i]
        if (p.star || p.accent !== !!pass || p.bucket !== b) continue
        ctx.moveTo(px[i] + p.r, py[i])
        ctx.arc(px[i], py[i], p.r, 0, Math.PI * 2)
        any = true
      }
      if (any) {
        ctx.fillStyle = `rgba(${rgb}, ${(0.18 + ((b + 0.5) / BUCKETS) * 0.6).toFixed(3)})`
        ctx.fill()
      }
    }
  }

  // Twinkling Y2K sparkles (few)
  ctx.lineWidth = 0.8
  const twinkleT = time * 0.002
  for (let i = 0; i < n; i++) {
    const p = particles[i]
    if (!p.star) continue
    const tw = 0.55 + Math.sin(twinkleT + p.phase) * 0.45
    const sz = p.r * 3.2 * tw + 1
    ctx.strokeStyle = `rgba(${p.accent ? colors.accent : colors.base}, ${(p.a * tw).toFixed(2)})`
    ctx.beginPath()
    ctx.moveTo(px[i] - sz, py[i])
    ctx.lineTo(px[i] + sz, py[i])
    ctx.moveTo(px[i], py[i] - sz)
    ctx.lineTo(px[i], py[i] + sz)
    ctx.stroke()
  }
}

const loop = (time) => {
  if (!running) return
  const elapsed = lastTime ? time - lastTime : 16.7
  lastTime = time
  const dt = Math.min(elapsed / 16.7, 3)

  // Adaptive budget: if frames stay slow, shed particles.
  if (elapsed > 26) slowFrames++
  else slowFrames = Math.max(0, slowFrames - 1)
  if (slowFrames > 90 && budgetScale > 0.4) {
    budgetScale *= 0.7
    slowFrames = 0
    populate()
  }

  // Low-power devices render particles at ~30fps.
  skip = !skip
  if (env.lowPower && skip) {
    frame = requestAnimationFrame(loop)
    return
  }
  step(env.lowPower ? dt * 2 : dt, time)
  draw(time)
  frame = requestAnimationFrame(loop)
}

const start = () => {
  if (running || env.reducedMotion || !env.pageVisible) return
  running = true
  lastTime = 0
  frame = requestAnimationFrame(loop)
}

const stop = () => {
  running = false
  cancelAnimationFrame(frame)
}

watch(
  () => [env.pageVisible, env.reducedMotion],
  () => {
    if (env.pageVisible && !env.reducedMotion) start()
    else {
      stop()
      draw(performance.now())
    }
  },
)

watch(
  () => props.theme,
  () => requestAnimationFrame(() => {
    readColors()
    if (!running) draw(performance.now())
  }),
)

let resizeTimer = 0
const onResize = () => {
  clearTimeout(resizeTimer)
  resizeTimer = setTimeout(resize, 120)
}

onMounted(() => {
  readColors()
  smoothPX = 0
  smoothPY = 0
  lastScroll = live.scrollY
  resize()
  window.addEventListener('resize', onResize, { passive: true })
  start()
})

onUnmounted(() => {
  stop()
  window.removeEventListener('resize', onResize)
})
</script>

<style scoped>
.particle-field {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  transition: opacity 800ms ease;
}
</style>
