<script setup lang="ts">
// The camera-frame mark: a raised hand inside camera corners, above a subtitle line.
// Same artwork as public/favicon.svg; `onPrimary` inverts it for the green footer.
defineProps<{ onPrimary?: boolean }>()
</script>

<template>
  <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" class="h-8 w-8 shrink-0">
    <rect width="64" height="64" rx="16" :fill="onPrimary ? '#FAF8F2' : '#5B6B2E'" />
    <path
      d="M12 22v-7a3 3 0 0 1 3-3h7M42 12h7a3 3 0 0 1 3 3v7M12 42v7a3 3 0 0 0 3 3h7M42 52h7a3 3 0 0 0 3-3v-7"
      fill="none"
      :stroke="onPrimary ? '#5B6B2E' : '#FAF8F2'"
      stroke-width="3.6"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <g
      transform="translate(32 26.5) scale(0.86) translate(-30 -26)"
      :stroke="onPrimary ? '#5B6B2E' : '#FAF8F2'"
      stroke-width="4.2"
      stroke-linecap="round"
    >
      <rect x="22.5" y="25" width="20.1" height="15" rx="7" :fill="onPrimary ? '#5B6B2E' : '#FAF8F2'" stroke="none" />
      <path d="M24.6 28V15.5M29.9 26V11.5M35.2 26V12.5M40.5 28V17M24 34l-6.4-7" fill="none" />
    </g>
    <rect x="20" y="43" width="24" height="4.4" rx="2.2" :fill="onPrimary ? '#9AAB5C' : '#C3D88A'" />
  </svg>
</template>
