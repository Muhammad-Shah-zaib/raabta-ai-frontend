<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SignVideo from '@/core/components/SignVideo/SignVideo.vue'
import { useInView } from '@/core/composables/useInView'
import { DEMO_VIDEO } from '@/core/constants/media'
import { STORY_STEPS } from '../../constants/homeContent'

const section = ref<HTMLElement | null>(null)
const steps = ref<HTMLElement | null>(null)
const active = ref(0)

// The clip only plays while the story is near the screen, and never with reduced motion.
const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
const nearby = useInView(section, { rootMargin: '200px 0px' })
const playing = computed(() => nearby.value && !reducedMotion)

const words = DEMO_VIDEO.caption.split(' ')
const total = String(STORY_STEPS.length).padStart(2, '0')

let observer: IntersectionObserver | undefined

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined' || !steps.value) return
  // A step becomes the active one as it crosses a thin band across the middle of the screen.
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) active.value = Number((entry.target as HTMLElement).dataset.step)
      }
    },
    { rootMargin: '-50% 0px -49% 0px' },
  )
  for (const step of steps.value.children) observer.observe(step)
})

onBeforeUnmount(() => observer?.disconnect())
</script>

<!--
  "How it works" as a scroll story: a phone stays pinned while the three steps scroll past,
  and it changes to match the step in view (signing, processing, subtitle). Scroll only
  switches the step; the changes themselves are short CSS transitions on transform and opacity.
-->
<template>
  <section id="how" ref="section" class="scroll-mt-4 border-t border-outline">
    <div class="container-page">
      <div class="pt-16 sm:pt-24 lg:pb-10">
        <p class="text-eyebrow">How it works</p>
        <h2 class="text-section-title mt-6 max-w-[16ch]">From signing to subtitles.</h2>
      </div>

      <div class="grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
        <!-- The pinned stage. On a phone it fills the screen and also shows the current step's
             text (the list below it only drives the scroll). On a laptop it is just the phone,
             with the steps scrolling past beside it. -->
        <div
          class="sticky top-0 z-10 flex h-svh flex-col justify-center bg-surface lg:top-[12svh] lg:h-auto lg:self-start lg:bg-transparent lg:pt-6"
        >
          <div class="story-phone mx-auto" :data-step="active">
            <div class="story-video">
              <SignVideo :src="DEMO_VIDEO.src" :poster="DEMO_VIDEO.poster" :label="DEMO_VIDEO.label" :playing="playing" fit="cover" />
            </div>

            <div class="story-scan" aria-hidden="true"></div>
            <div class="story-dots" aria-hidden="true"><span></span><span></span><span></span></div>

            <p class="story-chip text-status" aria-hidden="true">
              <span class="story-chip-dot"></span>
              {{ STORY_STEPS[active].status }}
            </p>

            <p class="story-caption font-urdu" dir="rtl" lang="ur">
              <template v-for="(word, index) in words" :key="index">
                <span class="story-word" :style="{ transitionDelay: `${200 + index * 130}ms` }">{{ word }}</span>{{ ' ' }}
              </template>
            </p>
          </div>

          <div class="mx-auto mt-4 flex w-full max-w-[260px] items-center gap-3 lg:max-w-[300px]" aria-hidden="true">
            <p class="text-small tabular-nums text-ink-muted">{{ String(active + 1).padStart(2, '0') }} / {{ total }}</p>
            <div class="flex flex-1 gap-1.5">
              <span
                v-for="(step, index) in STORY_STEPS"
                :key="step.title"
                class="story-bar"
                :class="{ 'is-done': index <= active }"
              ></span>
            </div>
          </div>

          <!-- Phone only: the current step's text, cross-fading in place. The list below is what
               screen readers read, so this copy is hidden from them. -->
          <div class="mt-6 grid lg:hidden" aria-hidden="true">
            <div
              v-for="(step, index) in STORY_STEPS"
              :key="step.title"
              class="story-swap col-start-1 row-start-1"
              :class="{ 'is-active': index === active }"
            >
              <h3 class="text-page-title">{{ step.title }}</h3>
              <p class="mt-3 text-body text-ink-muted">{{ step.text }}</p>
            </div>
          </div>
        </div>

        <!-- The steps. Each one becomes active as it crosses the middle of the screen. On a phone
             they are invisible scroll spacers, pulled up under the stage. -->
        <ol ref="steps" class="story-steps -mt-[50svh] pb-[45svh] lg:mt-0 lg:py-[14svh]">
          <li
            v-for="(step, index) in STORY_STEPS"
            :key="step.title"
            :data-step="index"
            class="story-step flex min-h-[90svh] flex-col justify-center"
            :class="{ 'is-active': index === active }"
          >
            <div class="max-lg:sr-only">
              <p class="text-small tabular-nums text-ink-muted">{{ String(index + 1).padStart(2, '0') }}</p>
              <h3 class="text-section-title mt-3">{{ step.title }}</h3>
              <p class="mt-5 max-w-[440px] text-lead text-ink-muted">{{ step.text }}</p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped>
.story-phone {
  position: relative;
  aspect-ratio: 9 / 16;
  height: min(44svh, 440px);
  overflow: hidden;
  border: 6px solid var(--color-ink);
  border-radius: 32px;
  background-color: var(--color-stage);
}
@media (min-width: 64rem) {
  .story-phone {
    height: min(68svh, 620px);
    border-width: 8px;
    border-radius: var(--radius-panel);
  }
}

/* Step 1 shows the clip, step 2 dims it while it is processed, step 3 lays the subtitle over it. */
.story-video {
  position: absolute;
  inset: 0;
  transition:
    opacity 0.6s ease,
    transform 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
}
[data-step='1'] .story-video {
  opacity: 0.3;
  transform: scale(1.05);
}
[data-step='2'] .story-video {
  opacity: 0.55;
}

/* Processing: a line sweeping down the frame and three pulsing dots. */
.story-scan {
  position: absolute;
  inset: 0;
  border-top: 2px solid var(--color-live);
  opacity: 0;
  transition: opacity 0.3s ease;
}
.story-dots {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.3s ease;
}
.story-dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: var(--color-live);
}
[data-step='1'] .story-scan,
[data-step='1'] .story-dots {
  opacity: 1;
}
@media (prefers-reduced-motion: no-preference) {
  [data-step='1'] .story-scan {
    animation: story-scan 1.6s ease-in-out infinite alternate;
  }
  [data-step='1'] .story-dots span {
    animation: story-pulse 1.1s ease-in-out infinite;
  }
  [data-step='1'] .story-dots span:nth-child(2) {
    animation-delay: 0.15s;
  }
  [data-step='1'] .story-dots span:nth-child(3) {
    animation-delay: 0.3s;
  }
}
@keyframes story-scan {
  to {
    transform: translateY(100%);
  }
}
@keyframes story-pulse {
  50% {
    transform: scale(0.5);
    opacity: 0.4;
  }
}

.story-chip {
  position: absolute;
  top: 14px;
  left: 14px;
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 9px;
  border-radius: var(--radius-chip);
  background-color: color-mix(in srgb, var(--color-caption-panel) 60%, transparent);
  color: var(--color-white);
  font-size: 10px;
}
.story-chip-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--color-live);
}

/* Subtitle: the panel rises, then the Urdu words appear one by one, right to left, like live captions. */
.story-caption {
  position: absolute;
  inset-inline: 10px;
  bottom: 10px;
  padding: 12px 14px;
  border-radius: var(--radius-caption);
  background-color: var(--color-caption-panel);
  color: var(--color-white);
  /* Urdu in Nastaliq: a little larger and taller than Latin text, and no letter spacing,
     which would pull the joined letters apart. */
  font-size: clamp(1.1rem, 2.8svh, 1.7rem);
  line-height: 1.9;
  text-align: center;
  opacity: 0;
  transform: translateY(24px);
  transition:
    opacity 0.4s ease,
    transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.story-word {
  display: inline-block;
  opacity: 0;
  transform: translateY(0.4em);
  transition:
    opacity 0.35s ease,
    transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
}
[data-step='2'] .story-caption,
[data-step='2'] .story-word {
  opacity: 1;
  transform: none;
}

.story-bar {
  height: 3px;
  flex: 1;
  border-radius: 2px;
  background-color: var(--color-outline-field);
  transition: background-color 0.4s ease;
}
.story-bar.is-done {
  background-color: var(--color-primary);
}

/*
 * Pacing: each step is most of a screen tall, so one flick does not fly past a step. While
 * this page is open the page snaps gently to the steps (proximity, and only the steps are
 * snap points, so the rest of the page scrolls freely), and a flick stops at each one.
 */
:global(html:has(.story-steps)) {
  scroll-snap-type: y proximity;
}
.story-step {
  scroll-snap-align: center;
  scroll-snap-stop: always;
}

/* Laptop: the step in view is full strength, the others fade back. */
@media (min-width: 64rem) {
  .story-step {
    opacity: 0.28;
    transition: opacity 0.5s ease;
  }
  .story-step.is-active {
    opacity: 1;
  }
}

/* Phone: the step texts sit on top of each other and cross-fade. */
.story-swap {
  opacity: 0;
  transform: translateY(12px);
  transition:
    opacity 0.4s ease,
    transform 0.5s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.story-swap.is-active {
  opacity: 1;
  transform: none;
}
</style>
