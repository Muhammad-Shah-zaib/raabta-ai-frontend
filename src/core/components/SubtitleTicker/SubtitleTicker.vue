<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    sentences: string[]
    /** How long a sentence stays once all its words are in. */
    holdMs?: number
    /** How long the "processing" dots show between sentences. */
    processingMs?: number
  }>(),
  { holdMs: 2600, processingMs: 1100 },
)

const WORD_MS = 130

const index = ref(0)
const processing = ref(false)
const words = computed(() => props.sentences[index.value]?.split(' ') ?? [])

const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
let timer: ReturnType<typeof setTimeout> | undefined

// Read, then dots, then the next sentence, forever.
function showNext() {
  processing.value = true
  timer = setTimeout(() => {
    index.value = (index.value + 1) % props.sentences.length
    processing.value = false
    timer = setTimeout(showNext, props.holdMs + words.value.length * WORD_MS)
  }, props.processingMs)
}

onMounted(() => {
  if (reducedMotion || props.sentences.length < 2) return
  timer = setTimeout(showNext, props.holdMs + words.value.length * WORD_MS)
})

onBeforeUnmount(() => clearTimeout(timer))
</script>

<!--
  Sample sentences shown like live subtitles: the words of each come in one by one, then
  three dots stand for the next sentence being processed. With reduced motion it shows the
  first sentence and stays still. Decorative: the parent hides it from screen readers.
-->
<template>
  <div class="ticker">
    <p :key="index" class="ticker-line" :class="{ 'is-leaving': processing }">
      <template v-for="(word, wordIndex) in words" :key="wordIndex">
        <span class="ticker-word" :style="{ animationDelay: `${wordIndex * WORD_MS}ms` }">{{ word }}</span>{{ ' ' }}
      </template>
    </p>
    <div class="ticker-dots" :class="{ 'is-on': processing }"><span></span><span></span><span></span></div>
  </div>
</template>

<style scoped>
.ticker {
  position: relative;
}
.ticker-line {
  transition:
    opacity 0.35s ease,
    transform 0.45s cubic-bezier(0.2, 0.7, 0.2, 1);
}
.ticker-line.is-leaving {
  opacity: 0;
  transform: translateY(-12px);
}
.ticker-word {
  display: inline-block;
  animation: ticker-word-in 0.5s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.ticker-dots {
  position: absolute;
  top: calc(0.5lh - 5px); /* level with the first line of text */
  inset-inline-start: 0; /* right-hand side for Urdu */
  display: flex;
  gap: 8px;
  opacity: 0;
  transition: opacity 0.25s ease;
}
.ticker-dots.is-on {
  opacity: 1;
}
.ticker-dots span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: var(--color-live);
  animation: ticker-pulse 1.1s ease-in-out infinite;
}
.ticker-dots:not(.is-on) span {
  animation-play-state: paused;
}
.ticker-dots span:nth-child(2) {
  animation-delay: 0.15s;
}
.ticker-dots span:nth-child(3) {
  animation-delay: 0.3s;
}

@keyframes ticker-word-in {
  from {
    opacity: 0;
    transform: translateY(0.4em);
  }
}
@keyframes ticker-pulse {
  50% {
    transform: scale(0.5);
    opacity: 0.4;
  }
}
</style>
