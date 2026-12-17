import { storeToRefs } from 'pinia'
import { onBeforeUnmount, ref, watch } from 'vue'
import { createLogger } from '@/core/utils/logger'
import {
  connectTranslationSocket,
  type PossibleMatch,
  type SentenceResult,
  type SignState,
  type TranslationSocket,
} from '../services/translationSocket'
import { NOTICE_SECONDS, PORTRAIT_FRAME } from '../constants/translation'
import { usePoseModelStore } from '../stores/poseModelStore'
import { useTranscriptStore } from '../stores/transcriptStore'
import { portraitCrop } from '../utils/portraitCrop'

const log = createLogger('translation')

/**
 * The translation pipeline: camera frame → body, hands and face (MediaPipe Holistic) → backend socket →
 * sentence → transcript. The backend cuts the stream into sentences (hands up, then down) and sends one
 * answer per sentence. MediaPipe itself is loaded app-wide by usePoseModelStore. Call prepare()
 * before opening the camera, start/stop with the camera, and pass every frame to handleFrame.
 */
export function useTranslation() {
  const store = useTranscriptStore()
  const poseModel = usePoseModelStore()
  /** True while MediaPipe is loading. */
  const { isLoading } = storeToRefs(poseModel)
  const isConnected = ref(false)
  const error = ref<string | null>(null)
  /** What the backend is doing with the current sentence. */
  const signState = ref<SignState>('idle')
  /** Shown when the model could not read the last sentence, with the sentences it may have been. */
  const notice = ref<{ text: string; options: PossibleMatch[] } | null>(null)
  // The rejected sentence the options belong to, and when it arrived (its transcript time if one is chosen).
  let unsure: { requestId: string; time: number } | null = null
  // A notice left alone hides after NOTICE_SECONDS: an unpicked possible match stays a plain rejection.
  let noticeTimer: ReturnType<typeof setTimeout> | undefined
  watch(notice, (value) => {
    clearTimeout(noticeTimer)
    if (value) noticeTimer = setTimeout(() => (notice.value = null), NOTICE_SECONDS * 1000)
  })

  let running = false
  let socket: TranslationSocket | null = null
  // Transcript times count from the first start.
  let startedAt = 0

  /** Waits for MediaPipe (usually loaded already). Resolves false, with `error` set, if it can't load. */
  async function prepare(): Promise<boolean> {
    error.value = null
    if (await poseModel.load()) return true
    error.value = 'Could not load the pose model. Check your connection and try again.'
    return false
  }

  async function start() {
    running = true
    error.value = null
    startedAt ||= performance.now()
    try {
      const opened = await connectTranslationSocket({
        onSentence: handleSentence,
        onState: (state) => {
          signState.value = state
          // A new sentence has started: the last one's possible matches no longer apply.
          if (state === 'signing') notice.value = null
        },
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
    const time = (performance.now() - startedAt) / 1000
    if (result.status === 'accepted' && result.text) {
      notice.value = null
      store.addSentence(result.text, time)
      return
    }
    const options = result.possible_matches
    unsure = { requestId: result.request_id, time }
    notice.value = options.length
      ? { text: 'Not sure what was signed. It may be:', options }
      : { text: 'Could not read that sentence. Please sign it again.', options: [] }
  }

  /** The user picked one of the possible matches: it joins the transcript, here and on the backend. */
  function choose(option: PossibleMatch) {
    if (!unsure || !notice.value?.options.includes(option)) return
    socket?.choose(unsure.requestId, option.sentence_id)
    store.addSentence(option.text, unsure.time)
    notice.value = null
  }

  /** "None of these": the possible matches go away and nothing is saved, as if they timed out. */
  function dismiss() {
    notice.value = null
  }

  function stop() {
    running = false
    signState.value = 'idle'
    notice.value = null
    socket?.close()
    socket = null
  }

  /** Resolves once the frame's pose is sent, so the camera loop sends the next one only then. */
  async function handleFrame(video: HTMLVideoElement) {
    const detector = poseModel.detector
    if (!socket || !detector) return
    const now = performance.now()
    // Only what the camera box shows. A bitmap moves to the worker without a copy, unlike a 2D canvas.
    const { sx, sy, sw, sh } = portraitCrop(video.videoWidth, video.videoHeight)
    const frame = await createImageBitmap(video, sx, sy, sw, sh, {
      resizeWidth: PORTRAIT_FRAME.width,
      resizeHeight: PORTRAIT_FRAME.height,
    })
    // Read before detect: the bitmap is empty once it moves to the worker.
    const { width, height } = frame
    const pose = await detector.detect(frame, now)
    // Every frame goes out, even with nobody in it: the backend times the pauses that end a sentence.
    socket?.sendFrame(pose, now, width, height)
  }

  // MediaPipe stays loaded for the next visit; only the socket closes.
  onBeforeUnmount(stop)

  return { isConnected, isLoading, error, signState, notice, prepare, start, stop, handleFrame, choose, dismiss }
}
