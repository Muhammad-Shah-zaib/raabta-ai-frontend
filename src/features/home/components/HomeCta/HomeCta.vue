<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<!--
  Closing call to action. The green band starts as a rounded card inside the page margins
  and opens to the full width as it scrolls in (scroll-driven, where supported). Elsewhere,
  and with reduced motion, it stays a card.
-->
<template>
  <section class="py-16 sm:py-24">
    <div class="cta-band bg-primary text-white">
      <div class="container-page">
        <!-- Inner padding keeps the text clear of the card's edge before the band opens. -->
        <div
          class="flex flex-col items-start gap-10 px-8 py-20 sm:px-14 sm:py-28 lg:flex-row lg:items-end lg:justify-between"
        >
          <h2 class="text-display max-w-[10ch]">Ready to try it?</h2>
          <RouterLink to="/translate" class="btn btn-on-primary !min-h-[60px] !px-9 !text-[18px]">
            Start translating
          </RouterLink>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The page container is 1280px with 32px padding, so this lines the card up with the content. */
.cta-band {
  clip-path: inset(0 max(32px, calc((100% - 1280px) / 2 + 32px)) round var(--radius-card));
}

@supports (animation-timeline: view()) {
  @media (prefers-reduced-motion: no-preference) {
    .cta-band {
      animation: cta-open linear both;
      animation-timeline: view();
      animation-range: entry 10% cover 45%;
    }
  }
}

@keyframes cta-open {
  to {
    clip-path: inset(0 0 round 0);
  }
}
</style>
