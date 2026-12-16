<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useInView } from '@/core/composables/useInView'
import { KEY_FIGURES } from '@/core/constants/project'
import { vReveal } from '@/core/directives/vReveal'
import { INTERPRETER_DOTS, MISSION_TEXT } from '../../constants/homeContent'

const words = MISSION_TEXT.split(' ')

const figure = (word: string) => KEY_FIGURES.find((f) => f.label.includes(word))?.value
const interpreters = figure('interpreters')

// The dots light up once, when most of the panel is on screen.
const panel = ref<HTMLElement | null>(null)
const lit = useInView(panel, { once: true, rootMargin: '0px 0px -35% 0px' })
</script>

<!--
  The mission on a dark panel. On a phone the whole panel carries a faint dot grid. From
  tablet width the grid moves into its own field, beside the text on a laptop and under it on
  a tablet, so no dot sits behind the words. When the panel comes into view, 22 of the field's
  dots light up one by one: one per certified interpreter, among all the dim ones. Where the
  browser supports scroll-driven animations, each line of the text goes from faint to full as
  it scrolls up the screen; elsewhere it is simply shown.
-->
<template>
  <section id="why" class="section-y scroll-mt-4">
    <div class="container-page">
      <!-- On a phone the panel reaches closer to the screen edges (12px), so the text has room. -->
      <div
        ref="panel"
        class="mission-panel -mx-5 grid gap-12 rounded-card bg-stage px-5 py-12 text-white sm:mx-0 sm:rounded-panel sm:px-12 sm:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] lg:gap-16 lg:p-16"
      >
        <div>
          <p v-reveal class="text-eyebrow !text-live">Our mission</p>
          <h2 v-reveal="80" class="mission-title mt-6 sm:mt-5 sm:max-w-[16ch]">Understood, without an interpreter.</h2>

          <p class="mission-text mt-10">
            <template v-for="(word, index) in words" :key="index">
              <span class="mission-word">{{ word }}</span>{{ ' ' }}
            </template>
          </p>

          <RouterLink v-reveal to="/about" class="btn btn-on-primary mt-12 sm:mt-10">About us</RouterLink>
        </div>

        <!-- The dot field, tablets and laptops only. -->
        <div class="hidden flex-col gap-5 sm:flex" aria-hidden="true">
          <div class="dot-field relative h-[168px] lg:h-auto lg:min-h-[336px] lg:flex-1">
            <span
              v-for="([x, y], index) in INTERPRETER_DOTS"
              :key="index"
              class="lit-dot"
              :class="{ 'is-lit': lit }"
              :style="{
                '--x': `${x}%`,
                '--y': `${y}%`,
                '--delay': `${300 + index * 110}ms`,
                '--breathe': `${3.2 + (index % 5) * 0.45}s`,
              }"
            ></span>
          </div>
          <p class="flex items-start gap-3 text-small text-footer-text">
            <span class="mt-1.5 size-2 shrink-0 rounded-full bg-live"></span>
            {{ interpreters }} lit dots: Pakistan's certified interpreters.
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/*
 * Faint dot grid: a still SVG tile, so it costs nothing to scroll. Across the whole panel on a
 * phone; from tablet width only inside the dot field.
 */
.mission-panel,
.dot-field {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='28' height='28'%3E%3Ccircle cx='14' cy='14' r='1.4' fill='white' fill-opacity='0.12'/%3E%3C/svg%3E");
  background-size: 28px 28px;
}
@media (min-width: 40rem) {
  .mission-panel {
    background-image: none;
  }
}

.mission-title {
  font-size: clamp(2.5rem, 3.6vw, 3.5rem);
  font-weight: 600;
  line-height: 1.02;
  letter-spacing: -0.045em;
}

/*
 * A lit dot sits exactly on a grid dot: its % position is rounded down to the 28px grid, then
 * moved to the middle of that cell. Browsers without CSS round() use the plain % position.
 */
.lit-dot {
  position: absolute;
  left: var(--x);
  top: var(--y);
  left: calc(round(down, var(--x), 28px) + 14px);
  top: calc(round(down, var(--y), 28px) + 14px);
  width: 18px;
  height: 18px;
  margin: -9px 0 0 -9px;
  opacity: 0;
  transform: scale(0);
  transition:
    opacity 0.5s ease,
    transform 0.6s cubic-bezier(0.3, 1.6, 0.5, 1);
  transition-delay: var(--delay);
}
.lit-dot.is-lit {
  opacity: 1;
  transform: none;
}
/* The glow: a blurred disc, bright near the dot and fading out with no edge. */
.lit-dot::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: 50%;
  background-color: var(--color-live);
  filter: blur(5px);
  opacity: 0.55;
}
/* The light itself: a small dot, paler in the middle like a lamp. */
.lit-dot::after {
  content: '';
  position: absolute;
  inset: 6px;
  border: 1.5px solid var(--color-live);
  border-radius: 50%;
  background-color: color-mix(in srgb, var(--color-live) 45%, white);
}
/*
 * As a dot lights, its glow flashes wide and settles. Then each glow breathes slowly, every
 * dot at its own pace (--breathe), so the field feels alive. Opacity and transform only.
 */
@media (prefers-reduced-motion: no-preference) {
  .lit-dot.is-lit::before {
    animation:
      dot-flash 1s ease-out var(--delay) both,
      dot-breathe var(--breathe) ease-in-out calc(var(--delay) + 1s) infinite alternate;
  }
}
@keyframes dot-flash {
  from {
    transform: scale(2.6);
    opacity: 0.9;
  }
}
@keyframes dot-breathe {
  from {
    opacity: 0.55;
  }
  to {
    opacity: 0.2;
  }
}

.mission-text {
  font-size: clamp(1.375rem, 2.2vw, 2.125rem);
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: -0.02em;
  color: var(--color-footer-text);
}
.mission-word {
  display: inline-block;
}

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .mission-word {
      animation: mission-fill linear both;
      animation-timeline: view();
      animation-range: cover 15% cover 42%;
    }
  }
}

@keyframes mission-fill {
  from {
    opacity: 0.22;
  }
  to {
    opacity: 1;
  }
}
</style>
