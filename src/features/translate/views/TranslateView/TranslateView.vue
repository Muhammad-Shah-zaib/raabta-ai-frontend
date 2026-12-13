<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { computed, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue'
import CameraControls from '../../components/CameraControls/CameraControls.vue'
import CameraStage from '../../components/CameraStage/CameraStage.vue'
// Text size buttons are hidden for now; they may come back later.
// import TextSizeControl from '../../components/TextSizeControl/TextSizeControl.vue'
import TranscriptPanel from '../../components/TranscriptPanel/TranscriptPanel.vue'
import TranslateIntro from '../../components/TranslateIntro/TranslateIntro.vue'
import { useCameraSession } from '../../composables/useCameraSession'
import { useCaptionSize } from '../../composables/useCaptionSize'
import { useTranslation } from '../../composables/useTranslation'
import { useTranscriptStore } from '../../stores/transcriptStore'

const store = useTranscriptStore()
const video = ref<HTMLVideoElement | null>(null)
const stage = useTemplateRef<InstanceType<typeof CameraStage>>('stage')

const translation = useTranslation()
const { isConnected, isLoading, signState, notice } = translation
const camera = useCameraSession(video, translation.handleFrame)
const { stream, isRunning, facingMode, hasBackCamera, fps, switchCamera } = camera
const captionSize = useCaptionSize()
const error = computed(() => camera.error.value ?? translation.error.value)

/** While a sentence is signed or read, say so; otherwise show why the last one was not understood. */
const status = computed(() => {
  if (!isRunning.value) return null
  if (signState.value === 'signing') return { icon: 'mdi:hand-back-right-outline', text: 'Reading your signs…', options: [] }
  if (signState.value === 'processing') return { icon: 'mdi:dots-horizontal', text: 'Translating the sentence…', options: [] }
  return notice.value ? { icon: 'mdi:help-circle-outline', ...notice.value } : null
})

watch(isRunning, (running) => (running ? translation.start() : translation.stop()))

/** Start loads MediaPipe first (spinner on the stage), then opens the camera. */
async function toggle() {
  if (isRunning.value) return camera.stop()
  if (await translation.prepare()) await camera.start()
}

/**
 * Full screen keeps Start/Stop and switch camera on the stage. Browsers without the
 * Fullscreen API for elements (iPhone Safari) get the stage stretched over the page instead.
 */
const isFullscreen = ref(false)

async function fullscreen() {
  if (document.fullscreenElement) return void document.exitFullscreen()
  if (isFullscreen.value) return void (isFullscreen.value = false)
  const el = stage.value?.$el as HTMLElement | undefined
  try {
    if (!el?.requestFullscreen) throw new Error('no Fullscreen API')
    await el.requestFullscreen()
  } catch {
    isFullscreen.value = true
  }
}

const syncFullscreen = () => (isFullscreen.value = document.fullscreenElement !== null)
const exitOnEscape = (event: KeyboardEvent) => {
  if (event.key === 'Escape' && isFullscreen.value && !document.fullscreenElement) isFullscreen.value = false
}
onMounted(() => {
  document.addEventListener('fullscreenchange', syncFullscreen)
  document.addEventListener('keydown', exitOnEscape)
})
onBeforeUnmount(() => {
  document.removeEventListener('fullscreenchange', syncFullscreen)
  document.removeEventListener('keydown', exitOnEscape)
})
</script>

<template>
  <div class="container-page flex flex-col gap-8 pb-16 pt-6 sm:gap-10 sm:pb-24 sm:pt-10">
    <TranslateIntro :model-connected="isConnected" />

    <div class="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div class="flex flex-col gap-4">
        <CameraStage
          ref="stage"
          :running="isRunning"
          :loading="isLoading"
          :fps="fps"
          :caption="store.current?.text ?? ''"
          :caption-size="captionSize.size.value"
          :fullscreen="isFullscreen"
        >
          <video
            v-if="stream"
            ref="video"
            :srcObject="stream"
            autoplay
            muted
            playsinline
            class="absolute inset-0 h-full w-full object-cover"
            :class="{ '-scale-x-100': facingMode === 'user' }"
          ></video>
          <template v-if="isFullscreen" #controls>
            <CameraControls
              :running="isRunning"
              :loading="isLoading"
              :can-switch="hasBackCamera"
              fullscreen
              @toggle="toggle"
              @switch-camera="switchCamera"
              @fullscreen="fullscreen"
            />
          </template>
        </CameraStage>

        <p v-if="error" role="alert" class="flex items-center gap-2 text-small text-ink sm:text-body">
          <Icon icon="mdi:alert-circle-outline" width="20" height="20" class="shrink-0" />
          {{ error }}
        </p>

        <p v-if="status" role="status" data-sign-status class="flex items-center gap-2 text-small text-ink sm:text-body">
          <Icon :icon="status.icon" width="20" height="20" class="shrink-0" />
          <!-- Each Urdu option in its own bdi, or the browser reverses their order inside the English line. -->
          <span>
            {{ status.text }}
            <template v-for="(option, index) in status.options" :key="option">
              <bdi>{{ option }}</bdi><template v-if="index < status.options.length - 1"> / </template>
            </template>
          </span>
        </p>

        <div class="flex flex-wrap items-center justify-between gap-4">
          <CameraControls
            :running="isRunning"
            :loading="isLoading"
            :can-switch="hasBackCamera"
            @toggle="toggle"
            @switch-camera="switchCamera"
            @fullscreen="fullscreen"
          />
          <!-- Hidden for now, may come back later.
          <TextSizeControl
            :can-decrease="captionSize.canDecrease.value"
            :can-increase="captionSize.canIncrease.value"
            @decrease="captionSize.decrease"
            @increase="captionSize.increase"
          />
          -->
        </div>

        <p class="text-small text-ink-muted sm:text-body">
          For best results: good light on your face, step back so both hands and your waist are in the frame,
          and lower your hands after each sentence.
        </p>
      </div>

      <TranscriptPanel />
    </div>
  </div>
</template>
