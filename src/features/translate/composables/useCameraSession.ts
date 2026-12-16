import { computed, onBeforeUnmount, onMounted, ref, shallowRef, type Ref } from 'vue'
import { createLogger } from '@/core/utils/logger'

export const CAPTURE_FPS = 30
// 720p, so the centred portrait strip MediaPipe reads (405x720 on a webcam) stays sharp. Each frame is
// scaled down to PORTRAIT_FRAME (360x640) before it moves to the worker, so the work per frame is unchanged.
export const CAPTURE_WIDTH = 1280
export const CAPTURE_HEIGHT = 720

const log = createLogger('camera')

/** Called with the <video> for each frame. The next frame waits until the returned promise settles. */
export type FrameHandler = (frame: HTMLVideoElement, index: number) => void | Promise<void>

type FacingMode = 'user' | 'environment'

const BACK_CAMERA_LABEL = /back|rear|environment/i

/**
 * True when the device has a rear-facing camera (phones/tablets). Device labels are only
 * filled in once camera permission is granted, so this is false before that.
 */
async function detectBackCamera(): Promise<boolean> {
  if (!navigator.mediaDevices?.enumerateDevices) return false
  try {
    const devices = await navigator.mediaDevices.enumerateDevices()
    return devices.some((d) => d.kind === 'videoinput' && BACK_CAMERA_LABEL.test(d.label))
  } catch {
    return false
  }
}

function describeError(err: unknown): string {
  const name = err instanceof DOMException ? err.name : ''
  if (name === 'NotAllowedError') return 'Camera permission was denied. Allow it in your browser and try again.'
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'No camera was found on this device.'
  if (name === 'NotReadableError') return 'The camera is in use by another app.'
  return 'Could not start the camera.'
}

/**
 * Opens the camera (getUserMedia, CAPTURE_WIDTH x CAPTURE_HEIGHT, capped at 30 fps) and hands the
 * <video> to `onFrame` up to CAPTURE_FPS times a second, never while the last frame is still in work.
 */
export function useCameraSession(video: Ref<HTMLVideoElement | null>, onFrame?: FrameHandler) {
  const stream = shallowRef<MediaStream | null>(null)
  const isRunning = computed(() => stream.value !== null)
  const isStarting = ref(false)
  const error = ref<string | null>(null)
  const facingMode = ref<FacingMode>('user')
  /** Only devices with a back camera get the switch-camera button. */
  const hasBackCamera = ref(false)
  const frameCount = ref(0)
  /** Frames actually handled over the last second (MediaPipe sets the pace on slow phones). */
  const fps = ref(0)

  let loopId = 0
  let busy = false
  let lastCapture = 0
  let windowStart = 0
  let windowFrames = 0
  const interval = 1000 / CAPTURE_FPS

  async function capture(now: number) {
    const el = video.value
    if (busy || !el || el.readyState < el.HAVE_CURRENT_DATA) return
    // Small tolerance so display-refresh jitter doesn't drop us to every other frame.
    if (now - lastCapture < interval - 2) return
    lastCapture = now

    busy = true
    try {
      await onFrame?.(el, ++frameCount.value)
    } catch (err) {
      log.warn('frame skipped', err)
    } finally {
      busy = false
    }
    // Stopped while this frame was in work.
    if (!stream.value) return

    windowFrames++
    if (now - windowStart >= 1000) {
      fps.value = Math.round((windowFrames * 1000) / (now - windowStart))
      windowStart = now
      windowFrames = 0
    }
  }

  function tick(now: number) {
    void capture(now)
    loopId = requestAnimationFrame(tick)
  }

  function startLoop() {
    lastCapture = 0
    windowStart = performance.now()
    windowFrames = 0
    loopId = requestAnimationFrame(tick)
  }

  function stopLoop() {
    cancelAnimationFrame(loopId)
    fps.value = 0
  }

  async function start() {
    if (isRunning.value || isStarting.value) return
    error.value = null
    if (!navigator.mediaDevices?.getUserMedia) {
      error.value = 'Camera access needs a secure page (HTTPS or localhost).'
      return
    }
    isStarting.value = true
    try {
      stream.value = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: facingMode.value,
          width: { ideal: CAPTURE_WIDTH },
          height: { ideal: CAPTURE_HEIGHT },
          frameRate: { ideal: CAPTURE_FPS, max: CAPTURE_FPS },
        },
      })
      frameCount.value = 0
      startLoop()
      log.info('started', stream.value.getVideoTracks()[0]?.getSettings())
      hasBackCamera.value = await detectBackCamera()
    } catch (err) {
      log.error('could not start', err)
      error.value = describeError(err)
    } finally {
      isStarting.value = false
    }
  }

  function stop() {
    stopLoop()
    stream.value?.getTracks().forEach((track) => track.stop())
    stream.value = null
  }

  async function switchCamera() {
    if (!hasBackCamera.value) return
    facingMode.value = facingMode.value === 'user' ? 'environment' : 'user'
    if (isRunning.value) {
      stop()
      await start()
    }
  }

  // If permission was granted on an earlier visit, labels are already available.
  onMounted(async () => {
    hasBackCamera.value = await detectBackCamera()
  })
  onBeforeUnmount(stop)

  return {
    stream,
    isRunning,
    isStarting,
    error,
    facingMode,
    hasBackCamera,
    frameCount,
    fps,
    start,
    stop,
    switchCamera,
  }
}
