<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { RouterLink } from 'vue-router'

const lines = ['Sign it.', 'Read it instantly.']
</script>

<!-- Large headline that rises line by line on load, then the copy, buttons and a scroll cue. -->
<template>
  <section class="container-page flex min-h-[72svh] flex-col justify-center pb-12 pt-10 sm:min-h-[80svh] sm:pb-16">
    <h1 class="text-hero">
      <span v-for="(line, index) in lines" :key="line" class="hero-line">
        <span :style="{ animationDelay: `${index * 110}ms` }">{{ line }}</span>
      </span>
    </h1>

    <p class="hero-fade mt-8 max-w-[560px] text-lead text-ink-muted" style="animation-delay: 320ms">
      Live subtitles for Pakistani Sign Language. Open your camera, sign a sentence, and read it as text.
    </p>

    <div class="hero-fade mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4" style="animation-delay: 420ms">
      <RouterLink to="/translate" class="btn btn-primary !min-h-[60px] !px-9 !text-[18px]">
        Start translating
      </RouterLink>
      <a href="#why" class="btn btn-secondary !min-h-[60px] !px-9 !text-[18px]">Why we built it</a>
    </div>

    <a
      href="#how"
      class="hero-fade mt-14 inline-flex items-center gap-2 self-start text-small text-ink-muted"
      style="animation-delay: 700ms"
    >
      See how it works
      <Icon icon="mdi:arrow-down" class="hero-bob size-4" aria-hidden="true" />
    </a>
  </section>
</template>

<style scoped>
/* Each line slides up from behind its own mask. The padding keeps descenders from being clipped. */
.hero-line {
  display: block;
  overflow: hidden;
  padding-bottom: 0.08em;
  margin-bottom: -0.08em;
}
.hero-line > span {
  display: block;
}

@media (prefers-reduced-motion: no-preference) {
  .hero-line > span {
    animation: hero-rise 1s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  .hero-fade {
    animation: hero-fade 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  }
  .hero-bob {
    animation: hero-bob 1.8s ease-in-out infinite;
  }
}

@keyframes hero-rise {
  from {
    transform: translateY(105%);
  }
}
@keyframes hero-fade {
  from {
    opacity: 0;
    transform: translateY(16px);
  }
}
@keyframes hero-bob {
  50% {
    transform: translateY(4px);
  }
}
</style>
