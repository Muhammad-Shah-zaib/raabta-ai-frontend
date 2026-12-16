<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { ref } from 'vue'
import { useInView } from '@/core/composables/useInView'
import { KEY_FIGURES } from '@/core/constants/project'
import { vReveal } from '@/core/directives/vReveal'
import { useCountUp } from '../../composables/useCountUp'

const list = ref<HTMLElement | null>(null)
const seen = useInView(list, { once: true, rootMargin: '0px 0px -15% 0px' })
const figures = KEY_FIGURES.map((figure) => ({ ...figure, display: useCountUp(figure.value, seen) }))
const last = KEY_FIGURES.length - 1

// "10 million" → 10000000, "250,000" → 250000.
const toNumber = (value: string) => Number(value.replace(/[^\d]/g, '')) * (/million/i.test(value) ? 1_000_000 : 1)
const deafPeople = toNumber(KEY_FIGURES.find((figure) => figure.label.includes('deaf'))!.value)
const interpreters = toNumber(KEY_FIGURES.find((figure) => figure.label.includes('interpreters'))!.value)
// Deaf people per certified interpreter, rounded down to a round number (454,545 → 450,000).
const perInterpreter = (Math.floor(deafPeople / interpreters / 10_000) * 10_000).toLocaleString('en-US')
</script>

<!--
  The gap: the ratio as the headline, then the three figures it comes from in a compact row
  (stacked on a phone or tablet) that counts up once in view.
-->
<template>
  <section class="section-y border-t border-outline">
    <div class="container-page">
      <p v-reveal class="text-eyebrow">The gap</p>
      <h2 v-reveal="80" class="gap-title mt-6 max-w-[22ch]">
        1 certified interpreter for every <span class="text-primary">{{ perInterpreter }}</span> deaf people.
      </h2>

      <ul ref="list" class="mt-10 grid gap-8 border-t border-outline pt-8 sm:mt-14 sm:pt-10 lg:grid-cols-3 lg:gap-10">
        <li v-for="(figure, index) in figures" :key="figure.label" v-reveal="index * 90">
          <p class="figure-value tabular-nums" :class="index === last ? 'text-primary' : 'text-ink'">
            <span aria-hidden="true">{{ figure.display.value }}</span>
            <span class="sr-only">{{ figure.value }}</span>
          </p>
          <p class="mt-2 text-body text-ink">{{ figure.label }}</p>
          <p v-if="figure.note" class="mt-1 text-small text-ink-muted">{{ figure.note }}</p>
        </li>
      </ul>

      <div class="mt-10 flex flex-col gap-4 border-t border-outline pt-8 sm:mt-14 sm:flex-row sm:items-center sm:justify-between">
        <p class="flex items-center gap-3 text-body text-ink">
          <Icon icon="mdi:check-decagram-outline" class="size-6 shrink-0 text-primary" aria-hidden="true" />
          Our dataset is verified by professional signers.
        </p>
        <p class="text-small text-ink-muted">
          Figures from our project proposal, citing People Groups and published sign language research.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.gap-title {
  font-size: clamp(2rem, 4.2vw, 3.75rem);
  font-weight: 600;
  line-height: 1.05;
  letter-spacing: -0.04em;
}
.figure-value {
  font-size: clamp(3rem, 5vw, 4.75rem);
  font-weight: 600;
  line-height: 0.95;
  letter-spacing: -0.045em;
}
</style>
