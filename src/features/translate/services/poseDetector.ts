import { createLogger } from '@/core/utils/logger'
import { HOLISTIC_MODEL_URL } from '../constants/translation'

const log = createLogger('mediapipe')

/**
 * One frame's landmarks, x and y normalised to the frame. A part not seen is null.
 * `left` is the signer's own left hand.
 */
export interface HolisticPose {
  /** BODY_POINT_COUNT points as [x, y, visibility]. */
  pose: number[][] | null
  left: number[][] | null
  right: number[][] | null
  /** The FACE_MESH_POINTS, in that order. */
  face: number[][] | null
}

export interface PoseDetector {
  /**
   * The landmarks in the frame (all null when nobody is in it). Takes ownership of `frame`.
   * Send one frame at a time and wait for its answer; timestamps must increase.
   */
  detect(frame: ImageBitmap, timestamp: number): Promise<HolisticPose>
  close(): void
}

type WorkerMessage = { type: 'ready' } | { type: 'error'; message: string } | { type: 'pose'; pose: HolisticPose }

/** Starts MediaPipe Holistic in a Web Worker (poseWorker.ts) and resolves once its model is loaded. */
export function createPoseDetector(): Promise<PoseDetector> {
  log.info('loading holistic model in a worker', HOLISTIC_MODEL_URL)
  const worker = new Worker(new URL('./poseWorker.ts', import.meta.url), { type: 'module' })
  let answer: ((pose: HolisticPose) => void) | null = null

  const detector: PoseDetector = {
    detect(frame, timestamp) {
      return new Promise((resolve) => {
        answer = resolve
        // Transferred, not copied: the frame moves to the worker.
        worker.postMessage({ frame, timestamp }, [frame])
      })
    },
    close() {
      log.info('closed')
      worker.terminate()
    },
  }

  return new Promise((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<WorkerMessage>) => {
      if (data.type === 'pose') return answer?.(data.pose)
      if (data.type === 'ready') return resolve(detector)
      worker.terminate()
      reject(new Error(data.message))
    }
    worker.onerror = (event) => {
      worker.terminate()
      reject(new Error(event.message || 'the pose worker failed to start'))
    }
  })
}
