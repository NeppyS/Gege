<template>
  <div class="photo-page">
    <PageHeader
      index="06"
      label="Photography"
      path="photography"
      title="Quiet frames|around the work."
      coords="CAM.03"
    />

    <section class="shell gallery" aria-label="Photographs">
      <figure
        v-for="(image, index) in images"
        :key="image.src"
        class="frame"
        :class="`frame-${index}`"
      >
        <div v-reveal="{ type: 'clip', delay: index * 120 }" v-parallax="image.speed" class="frame-inner">
          <div v-tilt="{ max: 5 }" class="frame-media hud-corners" data-cursor="view" data-cursor-label="View">
            <span class="corner tl"></span><span class="corner br"></span>
            <img :src="image.src" :alt="image.alt" :width="image.w" :height="image.h" loading="lazy" decoding="async" />
            <span class="frame-scan" aria-hidden="true"></span>
          </div>
        </div>
        <figcaption v-reveal="{ type: 'up', delay: 200 + index * 120 }" class="mono">
          <span>IMG_{{ String(index + 1).padStart(3, '0') }}</span>
          <span>{{ image.caption }}</span>
        </figcaption>
      </figure>
    </section>
  </div>
</template>

<script setup>
import PageHeader from '../components/PageHeader.vue'
import poolImage from '../assets/optimized/photo-pool.webp'
import cityImage from '../assets/optimized/photo-city.webp'
import skyImage from '../assets/optimized/photo-sky.webp'

defineOptions({ name: 'PhotographyPage' })

const images = [
  { src: poolImage, alt: 'Nephten standing in silhouette near a pool', caption: 'quiet focus', w: 682, h: 683, speed: 0.04 },
  { src: cityImage, alt: 'Nephten standing in front of a tall city building', caption: 'systems scale', w: 820, h: 820, speed: 0.1 },
  { src: skyImage, alt: 'Nephten in silhouette under a cloudy sky', caption: 'after-hours thinking', w: 900, h: 974, speed: 0.16 },
]
</script>

<style scoped>
.gallery {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: clamp(16px, 2.4vw, 32px);
  align-items: start;
  padding-bottom: clamp(40px, 8vw, 120px);
}

.frame {
  display: grid;
  gap: 12px;
}

.frame-1 {
  margin-top: clamp(40px, 8vw, 120px);
}

.frame-2 {
  margin-top: clamp(80px, 16vw, 240px);
}

.frame-media {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--line-2);
  border-radius: 18px;
  background: var(--bg-3);
}

.frame-media img {
  width: 100%;
  aspect-ratio: 4 / 5;
  object-fit: cover;
  filter: grayscale(0.3) contrast(1.05);
  transform: scale(1.06);
  transition:
    filter 800ms ease,
    transform 1200ms var(--ease-out);
}

.frame-media:hover img {
  filter: grayscale(0) contrast(1.02);
  transform: scale(1);
}

.frame-scan {
  position: absolute;
  inset: 0;
  background: linear-gradient(180deg, transparent 46%, rgba(185, 205, 255, 0.25) 50%, transparent 54%);
  mix-blend-mode: screen;
  opacity: 0;
  transition: opacity 400ms ease;
}

.frame-media:hover .frame-scan {
  opacity: 1;
  animation: scanY 2.4s linear infinite;
}

.frame figcaption {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  color: var(--muted);
  font-size: 0.64rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.frame figcaption span:first-child {
  color: var(--blue-text);
}

@media (max-width: 820px) {
  .gallery {
    grid-template-columns: 1fr;
    max-width: 520px;
  }

  .frame-1,
  .frame-2 {
    margin-top: 0;
  }
}
</style>
