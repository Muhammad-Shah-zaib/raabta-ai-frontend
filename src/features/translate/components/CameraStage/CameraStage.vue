<script setup lang="ts">
import { Icon } from '@iconify/vue'
import CameraPlaceholder from '../CameraPlaceholder/CameraPlaceholder.vue'
import CaptionBar from '../CaptionBar/CaptionBar.vue'
import LiveBadge from '../LiveBadge/LiveBadge.vue'

defineProps<{
  running: boolean
  caption: string
  captionSize: number
  fps?: number
  loading?: boolean
  /** Fills the screen. Also the fallback where the browser has no Fullscreen API (iPhone). */
  fullscreen?: boolean
}>()
</script>

<!--
  The video area: a portrait 9:16 box, the shape the model reads. The video fills it (object-cover), so the box
  shows exactly the part of the camera that is sent (see portraitCrop). Full screen centres the box on a dark screen.
  The default slot holds the camera <video>; the placeholder shows when it is empty.
  The `controls` slot sits in the top-right corner and the `notice` slot under it, centred (both used in full screen).
-->
<template>
  <div :class="{ 'fixed inset-0 z-50 flex items-center justify-center bg-stage': fullscreen }">
    <div
      class="relative aspect-[9/16] overflow-hidden bg-stage"
      :class="fullscreen ? 'w-[min(100%,calc(100svh*9/16))]' : 'mx-auto w-full max-w-[calc(75svh*9/16)] rounded-card'"
    >
      <slot><CameraPlaceholder /></slot>
      <div
        v-if="loading"
        class="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-stage text-white"
        role="status"
      >
        <Icon icon="mdi:loading" width="40" height="40" class="animate-spin" />
        <p class="text-ui">Loading the pose model…</p>
      </div>
      <LiveBadge :live="running" :fps="fps" class="absolute left-4 top-4" />
      <div v-if="$slots.controls" class="absolute right-4 top-4">
        <slot name="controls" />
      </div>
      <div v-if="$slots.notice" class="absolute inset-x-4 top-20 mx-auto max-w-xl rounded-card bg-caption-panel/90 p-4 text-white">
        <slot name="notice" />
      </div>
      <CaptionBar :text="caption" :size="captionSize" class="absolute inset-x-0 bottom-0" />
    </div>
  </div>
</template>