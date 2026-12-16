<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
import AppLogo from '@/core/components/AppLogo/AppLogo.vue'
import SubtitleTicker from '@/core/components/SubtitleTicker/SubtitleTicker.vue'
import { APP_NAME, APP_TAGLINE } from '@/core/constants/app'
import { SAMPLE_SENTENCES } from '@/core/constants/media'
</script>

<!--
  Log in and sign up. A full-width header with the wordmark top left sits above everything.
  On a phone or tablet the page follows (then the slim footer), as in the secondary layout.
  From lg up the page takes the right half and a green panel on the left plays sample Urdu
  sentences as subtitles. The panel is decoration, hidden from screen readers.
-->
<template>
  <div class="flex min-h-screen flex-col">
    <header class="px-8 py-4 sm:py-6">
      <RouterLink to="/" :aria-label="`${APP_NAME} home`" class="inline-block">
        <AppLogo />
      </RouterLink>
    </header>

    <div class="flex flex-1 flex-col lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <main class="container-page flex flex-1 flex-col items-center justify-start pb-6 pt-0 lg:justify-center lg:pb-12">
        <slot><RouterView /></slot>
      </main>

      <aside class="hidden pb-8 pl-8 lg:order-first lg:block" aria-hidden="true">
        <div class="flex h-full min-h-[560px] flex-col rounded-panel bg-primary p-12 text-white xl:p-16">
          <div class="flex flex-1 items-center">
            <SubtitleTicker
              :sentences="SAMPLE_SENTENCES"
              dir="rtl"
              lang="ur"
              class="min-h-[3.4em] w-full font-urdu text-section-title !leading-[1.7]"
            />
          </div>

          <div>
            <p class="text-item-title">Sign it. Read it instantly.</p>
            <p class="mt-3 max-w-[40ch] text-body text-footer-text">{{ APP_TAGLINE }}, right in your browser.</p>
          </div>
        </div>
      </aside>
    </div>

    <footer class="bg-primary text-on-primary lg:hidden">
      <div class="container-page py-5 text-small sm:text-right">
        <p>{{ APP_TAGLINE }}</p>
      </div>
    </footer>
  </div>
</template>
