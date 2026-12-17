<script setup lang="ts">
import { Icon } from '@iconify/vue'
import type { PossibleMatch } from '../../services/translationSocket'

defineProps<{ icon: string; text: string; options: PossibleMatch[] }>()
defineEmits<{ choose: [option: PossibleMatch]; dismiss: [] }>()
</script>

<!--
  What is happening with the current sentence. When the model could not tell some sentences apart,
  each is a button on its own line: picking one adds it to the transcript, and "None of these" closes the list
  without saving anything. Text colour comes from the parent.
-->
<template>
  <div data-sign-status class="flex flex-col gap-3 text-small sm:text-body">
    <p role="status" class="flex items-center gap-2">
      <Icon :icon="icon" width="20" height="20" class="shrink-0" />
      {{ text }}
    </p>
    <ul v-if="options.length" class="flex flex-col gap-2">
      <li v-for="option in options" :key="option.sentence_id">
        <button
          type="button"
          dir="auto"
          class="w-full cursor-pointer rounded-card border border-current/30 px-4 py-3 text-start font-medium hover:border-current"
          @click="$emit('choose', option)"
        >
          {{ option.text }}
        </button>
      </li>
      <li>
        <button
          type="button"
          class="w-full cursor-pointer rounded-card border border-current/30 px-4 py-3 text-start font-medium hover:border-current"
          @click="$emit('dismiss')"
        >
          None of these
        </button>
      </li>
    </ul>
  </div>
</template>
