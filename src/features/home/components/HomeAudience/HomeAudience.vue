<script setup lang="ts">
import { AUDIENCES } from '@/core/constants/project'
import { vReveal } from '@/core/directives/vReveal'
</script>

<template>
  <section class="section-y">
    <div class="container-page">
      <p v-reveal class="text-eyebrow">Who it's for</p>
      <h2 v-reveal="80" class="text-section-title mt-6 max-w-[18ch]">Made for everyday conversations.</h2>

      <div class="mt-12 grid gap-6 md:grid-cols-3">
        <article
          v-for="(audience, index) in AUDIENCES"
          :key="audience.title"
          v-reveal="index * 90"
          class="card p-8"
        >
          <h3 class="text-box-title">{{ audience.title }}</h3>
          <p class="mt-3 text-body text-ink-muted">{{ audience.text }}</p>
        </article>
      </div>
    </div>
  </section>
</template>
