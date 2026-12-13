import { onBeforeUnmount, ref } from 'vue'
import { createLogger } from '@/core/utils/logger'
import { createPoseDetector, type PoseDetector } from '../services/poseDetector'
import {
  connectTranslationSocket,
  type SentenceResult,
  type SignState,
  type TranslationSocket,
} from '../services/translationSocket'
import { useTranscriptStore } from '../stores/transcriptStore'

const log = createLogger('translation')

/**
 * The translation pipeline: camera frame → body, hands and face (MediaPipe Holistic) → backend socket →
 * sentence → transcript. The backend cuts the stream into sentences (hands up, then down) and sends one
 * answer per sentence. Call prepare() before opening the camera, start/stop with the camera,
 * and pass every frame to handleFrame.
 */
export function useTranslation() {
  const store = useTranscriptStore()
  const isConnected = ref(false)
  /** True while MediaPipe is loading. */
  const isLoading = ref(false)
  const error = ref<string | null>(null)
  /** What the backend is doing with the current sentence. */
  const signState = ref<SignState>('idle')
  /** Shown when the model could not read the last sentence, with the sentences it may have been. */
  const notice = ref<{ text: string; options: string[] } | null>(null)

  let running = false
  let socket: TranslationSocket | null = null
  let detector: PoseDetector | null = null
  // Transcript times count from the first start.
  let startedAt = 0

  /** Loads MediaPipe (once). Resolves false, with `error` set, if it can't. */
  async function prepare(): Promise<boolean> {
    if (detector) return true
    isLoading.value = true
    error.value = null
    try {
      detector = await createPoseDetector()
      return true
    } catch (err) {
      log.error('could not load MediaPipe', err)
      error.value = 'Could not load the pose model. Check your connection and try again.'
      return false
    } finally {
      isLoading.value = false
    }
  }

  async function start() {
    running = true
    error.value = null
    startedAt ||= performance.now()
    try {
      const opened = await connectTranslationSocket({
        onSentence: handleSentence,
        onState: (state) => (signState.value = state),
        onConnectedChange: (connected) => {
          log.info(connected ? 'connected' : 'disconnected')
          isConnected.value = connected
        },
      })
      // Stopped while connecting.
      if (!running) return opened.close()
      socket = opened
    } catch (err) {
      log.error('could not connect', err)
      error.value = 'Could not connect to the translator. Check your connection and try again.'
    }
  }

  function handleSentence(result: SentenceResult) {
    log.info('sentence', result)
    if (result.status === 'accepted' && result.text) {
      notice.value = null
      store.addSentence(result.text, (performance.now() - startedAt) / 1000)
      return
    }
    const options = result.possible_matches.map((match) => match.text)
    notice.value = options.length
      ? { text: 'Not sure what was signed. It may be:', options }
      : { text: 'Could not read that sentence. Please sign it again.', options: [] }
  }

  function stop() {
    running = false
    signState.value = 'idle'
    notice.value = null
    socket?.close()
    socket = null
  }

  function handleFrame(frame: HTMLCanvasElement) {
    if (!socket || !detector) return
    const now = performance.now()
    // Every frame goes out, even with nobody in it: the backend times the pauses that end a sentence.
    socket.sendFrame(detector.detect(frame, now), now, frame.width, frame.height)
  }

  onBeforeUnmount(() => {
    stop()
    detector?.close()
  })

  return { isConnected, isLoading, error, signState, notice, prepare, start, stop, handleFrame }
}
