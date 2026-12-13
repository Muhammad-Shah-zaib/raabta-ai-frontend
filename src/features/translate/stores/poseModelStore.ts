import { defineStore } from 'pinia'
import { ref, shallowRef } from 'vue'
import { createLogger } from '@/core/utils/logger'
import { createPoseDetector, type PoseDetector } from '../services/poseDetector'

const log = createLogger('pose-model')

/**
 * MediaPipe, loaded once for the whole app. main.ts calls load() as soon as someone is logged in
 * (on any page) and unload() on logout, so Start on /translate does not wait for the download.
 */
export const usePoseModelStore = defineStore('poseModel', () => {
  const detector = shallowRef<PoseDetector | null>(null)
  const isLoading = ref(false)
  let loading: Promise<PoseDetector | null> | null = null
  // Bumped by unload(), so a load that finishes after logout is thrown away.
  let generation = 0

  /** Loads the model, or joins the load already running. Resolves null if it failed (the next call retries). */
  function load(): Promise<PoseDetector | null> {
    loading ??= loadOnce(++generation)
    return loading
  }

  async function loadOnce(mine: number): Promise<PoseDetector | null> {
    isLoading.value = true
    try {
      const ready = await createPoseDetector()
      if (mine !== generation) {
        ready.close()
        return null
      }
      return (detector.value = ready)
    } catch (err) {
      log.error('could not load MediaPipe', err)
      if (mine === generation) loading = null
      return null
    } finally {
      if (mine === generation) isLoading.value = false
    }
  }

  function unload() {
    generation++
    detector.value?.close()
    detector.value = null
    loading = null
    isLoading.value = false
  }

  return { detector, isLoading, load, unload }
})
